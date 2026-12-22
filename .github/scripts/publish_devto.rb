#!/usr/bin/env ruby
# frozen_string_literal: true

require 'date'
require 'json'
require 'net/http'
require 'pathname'
require 'time'
require 'uri'
require 'yaml'

SITE_URL = 'https://mzworthington.co.uk'
API_BASE = 'https://dev.to/api'
KRAMDOWN_IAL_RE = /\{:[^}]+\}/
FILENAME_RE = /^\d{4}-\d{2}-\d{2}-(.+)\.(?:md|markdown)$/

def parse_front_matter(text)
  return [{}, text] unless text.start_with?("---\n")

  end_idx = text.index("\n---\n", 4)
  return [{}, text] if end_idx.nil?

  raw_fm = text[4...end_idx]
  body = text[(end_idx + 5)..] || ''
  data = YAML.safe_load(raw_fm, permitted_classes: [Time, Date]) || {}
  [data.is_a?(Hash) ? data : {}, body]
end

def normalise_tags(raw_tags)
  return [] unless raw_tags.is_a?(Array)

  raw_tags.each_with_object([]) do |tag, acc|
    slug = tag.to_s.downcase.gsub(/[^a-z0-9]/, '')
    acc << slug if !slug.empty? && !acc.include?(slug)
    break acc if acc.length == 4
  end
end

def clean_body_for_devto(body)
  cleaned = body.gsub('<!--more-->', '')
  cleaned = cleaned.gsub(KRAMDOWN_IAL_RE, '')
  cleaned = cleaned.gsub(%r{\]\((/[^/)][^)]*)\)}, "](#{SITE_URL}\\1)")
  cleaned = cleaned.gsub(%r{\b(href|src)="(/[^/][^"]*)"}, %(\\1="#{SITE_URL}\\2"))
  "#{cleaned.strip}\n"
end

def build_canonical_url(path, fm)
  match = FILENAME_RE.match(path.basename.to_s)
  slug = match ? match[1] : path.basename(path.extname).to_s
  category = fm['category'] || fm['categories'] || ''
  category = category.first if category.is_a?(Array)
  cat_slug = category.to_s.gsub(%r{^/+|/+$}, '')
  cat_slug.empty? ? "#{SITE_URL}/blog/#{slug}" : "#{SITE_URL}/blog/#{cat_slug}/#{slug}"
end

def api_request(method, endpoint, api_key, payload = nil)
  uri = URI("#{API_BASE}#{endpoint}")
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = true
  http.read_timeout = 30

  klass = case method
          when 'GET' then Net::HTTP::Get
          when 'POST' then Net::HTTP::Post
          when 'PUT' then Net::HTTP::Put
          else raise ArgumentError, "Unsupported method: #{method}"
          end

  req = klass.new(uri)
  req['api-key'] = api_key
  req['Accept'] = 'application/vnd.forem.api-v1+json'
  req['Content-Type'] = 'application/json'
  req['User-Agent'] = 'mzworthington-blog-publisher/1.0'
  req.body = JSON.generate(payload) unless payload.nil?

  retries = 0
  loop do
    resp = http.request(req)
    if resp.code == '429' && retries < 5
      retry_after = resp['Retry-After'].to_i
      wait_s = retry_after.positive? ? retry_after + 1 : 15 * (retries + 1)
      warn "Rate limited by Dev.to (429); retrying in #{wait_s}s..."
      sleep wait_s
      retries += 1
      next
    end
    raise "#{method} #{endpoint} failed (#{resp.code}): #{resp.body}" unless resp.is_a?(Net::HTTPSuccess)

    return JSON.parse(resp.body)
  end
end

def find_existing_article(articles, canonical_url, title)
  return nil unless articles.is_a?(Array)

  articles.find do |article|
    article.is_a?(Hash) && (article['canonical_url'] == canonical_url || article['title'] == title)
  end
end

def parse_post_date(path, fm)
  raw_date = fm['date']
  case raw_date
  when Time
    raw_date.utc
  when Date
    Time.utc(raw_date.year, raw_date.month, raw_date.day)
  when String
    stripped = raw_date.strip
    stripped.empty? ? nil : Time.parse(stripped).utc
  else
    match = /^(\d{4})-(\d{2})-(\d{2})-/.match(path.basename.to_s)
    match ? Time.utc(match[1].to_i, match[2].to_i, match[3].to_i) : nil
  end
rescue ArgumentError
  nil
end

def resolve_publish_settings(post_time, publish, existing_article, now = Time.now.utc)
  return [true, post_time.utc.iso8601] if post_time && post_time > now
  return [true, nil] if publish
  return [nil, nil] if existing_article && existing_article['published'] == true

  [false, nil]
end

def publish_post(path, api_key, publish, existing_articles, now: Time.now.utc)
  fm, body = parse_front_matter(path.read(encoding: 'utf-8'))
  title = (fm['title'] || path.basename(path.extname)).to_s
  canonical_url = build_canonical_url(path, fm)

  article_payload = {
    'title' => title,
    'body_markdown' => clean_body_for_devto(body),
    'canonical_url' => canonical_url,
    'tags' => normalise_tags(fm['tags'])
  }
  article_payload['description'] = fm['description'].to_s if fm['description']
  image = fm['image']
  if image.is_a?(String) && !image.empty? && !image.downcase.end_with?('.svg')
    article_payload['main_image'] = image.start_with?('/') ? "#{SITE_URL}#{image}" : image
  end

  post_time = parse_post_date(path, fm)
  existing_article = find_existing_article(existing_articles, canonical_url, title)
  published_flag, published_at = resolve_publish_settings(post_time, publish, existing_article, now)

  article_payload['published'] = published_flag unless published_flag.nil?
  article_payload['published_at'] = published_at unless published_at.nil?

  existing_id = existing_article && existing_article['id']&.to_i
  if existing_id
    result = api_request('PUT', "/articles/#{existing_id}", api_key, { 'article' => article_payload })
    action = 'Updated'
  else
    result = api_request('POST', '/articles', api_key, { 'article' => article_payload })
    action = 'Created'
  end

  published_state = published_flag.nil? ? 'unchanged' : published_flag
  schedule_info = published_at ? ", published_at=#{published_at}" : ''
  puts "#{action} Dev.to article for #{path} (published=#{published_state}#{schedule_info}): #{result['url']}"
end

if __FILE__ == $PROGRAM_NAME
  api_key = ENV.fetch('DEVTO_API_KEY', '').strip
  if api_key.empty?
    warn 'Error: DEVTO_API_KEY secret is not set. Add it in GitHub Repo -> Settings -> Secrets and variables -> Actions.'
    exit 1
  end

  publish = ENV.fetch('DEVTO_PUBLISH', 'false').downcase == 'true'
  raw_args = ARGV.reject { |arg| arg.strip.empty? }
  paths = if raw_args == ['all']
            Dir.glob('_posts/*.{md,markdown}').sort.map { |arg| Pathname.new(arg) }
          else
            raw_args.map { |arg| Pathname.new(arg) }
          end
  if paths.empty?
    puts 'No post paths provided; nothing to publish.'
    exit 0
  end

  existing_articles = api_request('GET', '/articles/me/all?per_page=100', api_key)

  paths.each_with_index do |path, idx|
    unless path.file?
      puts "Skipping missing file: #{path}"
      next
    end
    publish_post(path, api_key, publish, existing_articles)
    sleep 4 if idx < paths.length - 1
  end
end
