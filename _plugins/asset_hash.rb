# frozen_string_literal: true

require "digest"
require "fileutils"

# Content-hash compiled CSS and JS assets after Jekyll writes _site so
# Cloudflare Pages can serve them with long-lived immutable cache headers.
Jekyll::Hooks.register :site, :post_write do |site|
  dest = site.dest
  mapping = {}

  { "css" => "*.css", "js" => "*.js" }.each do |subdir, glob|
    dir = File.join(dest, "assets", subdir)
    next unless Dir.exist?(dir)

    Dir.glob(File.join(dir, glob)).sort.each do |path|
      next unless File.file?(path)

      ext = File.extname(path)
      stem = File.basename(path, ext)
      next if stem.match?(/\.[0-9a-f]{10}\z/)

      if subdir == "js"
        minify = File.expand_path("../bin/minify-js.mjs", __dir__)
        raise "failed to minify #{path}" unless system("node", minify, path)
      end

      digest = Digest::SHA256.file(path).hexdigest[0, 10]
      hashed_name = "#{stem}.#{digest}#{ext}"
      hashed_path = File.join(dir, hashed_name)

      FileUtils.mv(path, hashed_path)
      mapping["/assets/#{subdir}/#{stem}#{ext}"] = "/assets/#{subdir}/#{hashed_name}"
    end
  end

  next if mapping.empty?

  pattern = Regexp.union(mapping.keys)
  targets = Dir.glob(File.join(dest, "**", "*.html"))
  sw_path = File.join(dest, "service-worker.js")
  targets << sw_path if File.file?(sw_path)

  targets.each do |target_path|
    content = File.read(target_path, encoding: "UTF-8")
    updated = content.gsub(pattern, mapping)
    File.write(target_path, updated, encoding: "UTF-8") if updated != content
  end
end
