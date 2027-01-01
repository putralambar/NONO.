require 'json'
require 'cgi'
require_relative 'publications'
require_relative 'academic_profile'
module Portfolio
  module Filters
    def localize(text, lang, translation)
      lang == 'id' && translation && !translation.empty? ? translation : text
    end

    def as_array(value)
      value.is_a?(Array) ? value : [value]
    end

    def publication_text(record, lang)
      return {} unless record
      %w[description abstract summary].each_with_object({}) do |key, sections|
        value = lang == 'id' ? record["#{key}_id"] || record[key] : record[key]
        sections[key] = value if value && !sections.value?(value)
      end
    end

    def resource(url)
      return unless url.is_a?(String)
      return url if url.match?(%r{\Ahttps?://[^/\s]}i)
      relative_url(url) if url.match?(%r{\A/(?![/\\])})
    end

    def inline_json(value)
      JSON.generate(value).gsub('<','\u003c')
    end
  end

  class Catalog < Jekyll::Generator
    priority :highest

    def validate_document(key, doc)
      data = doc.data
      required = key == 'books' ? 'key' : 'title'
      raise "#{doc.path}: missing #{required}" if data[required].to_s.strip.empty?
      if key == 'research'
        raise "#{doc.path}: invalid research status" unless %w[ongoing completed published].include?(data['status'])
        unless data['research_areas'].is_a?(Array) && !data['research_areas'].empty?
          raise "#{doc.path}: supply a list of research areas"
        end
      end
      %w[projects research datasets publications members technologies tags visualizations].each do |field|
        raise "#{doc.path}: expected list for #{field}" if data.key?(field) && !data[field].is_a?(Array)
      end
      %w[repository demo documentation download url image slides video cover syllabus purchase preview].each do |field|
        next if data[field].to_s.empty?
        raise "#{doc.path}: invalid #{field} URL" unless data[field].to_s.match?(%r{\A(?:https?://[^/\s]|/(?![/\\]))})
      end
    end

    def add_page(path, data, body = '')
      dir = path.sub(%r{^/}, '')
      obj = Jekyll::PageWithoutAFile.new(@site, @site.source, dir, 'index.html')
      obj.data.merge!(data)
      obj.content = body
      @site.pages << obj
      obj
    end

    def generate(site)
      @site = site
      flags = site.config['features']
      flags['intelligence'] = flags['books'] = flags['observatory'] = false unless flags['publications']
      if flags['publications']
        Publications.generate(site).each do |row|
          add_page("/publications/#{row['slug']}/",
                   { 'layout'=>%w[book chapter].include?(row['kind']) && flags['books'] ? 'book' : 'publication',
                     'section'=>'publications', 'record'=>row,
                     'slug'=>row['slug'], 'title'=>row['title'],
                     'summary'=>row['description'] || row['summary'] || row['abstract'],
                     'summary_id'=>row['description_id'] || row['summary_id'] || row['abstract_id'] })
        end
      else
        site.data['generated'] = { 'publications'=>[] }
      end
      AcademicProfile.generate(site)
      site.config['local_libs'] = File.file?(site.in_source_dir('assets/lib/fuse.mjs'))
      site.config['fonts'] = %w[inter space-grotesk source-serif-4 jetbrains-mono]
      nav = site.data['navigation'].reject! { |n| flags[n['key']] == false } || site.data['navigation']
      rows = site.data['translations']
      langs = flags['multilingual'] ? %w[en id] : ['en']
      site.data['translations'] = langs.each_with_index.to_h do |lang,i|
        labels = rows.transform_values { |v| v[i] }
        nav.each { |n| labels[n['key']] = n[lang] }
        [lang, labels]
      end
      nav.each do |n|
        next if n['group']=='none'
        add_page(n['path'], {'layout'=> n['key']=='cv' ? 'cv' : 'page', 'section'=>n['key']})
      end
      site.collections.each do |key,col|
        section = key == 'posts' ? 'articles' : key
        col.docs.reject! { |d| flags[section] == false || d.data['private'] || d.data['published']==false }
        col.docs.each do |d|
          validate_document(key, d)
          d.data['publications'] = d.data['publications'].map(&:to_s) if d.data['publications']
          if key == 'books'
            d.data['key'] = d.data['key'].to_s
            next
          end
          d.data['section'] = section
          d.data['layout'] ||= {'research'=>'research','projects'=>'project','teaching'=>'course',
                                'posts'=>'post','notes'=>'note','prompts'=>'prompt','datasets'=>'dataset',
                                'software'=>'software','lab'=>'lab','talks'=>'talk'}[key] || 'entry'
          d.data['slug'] ||= d.basename_without_ext
        end
      end
      base = site.pages.select { |d| d.data['section'] } + site.collections.reject { |k,_| k=='books' }.values.flat_map(&:docs)
      notes = site.collections.fetch('notes').docs.to_h { |n| [n.data['slug'],n] }
      notes.each_value do |n|
        n.data['outgoing'] = n.content.scan(/\[\[([\w-]+)\]\]/).flatten
        n.content = n.content.gsub(/\[\[([\w-]+)\]\]/) do
          dest = notes.fetch(Regexp.last_match(1)) { |slug| raise "#{n.path}: unresolved note #{slug}" }
          "[#{dest.data['title']}](../#{dest.data['slug']}/)"
        end
      end
      base.each do |doc|
        data = doc.data
        path = doc.url
        section = data['section']
        if section == 'articles' && path.start_with?('/blog/')
          langs.each do |lang|
            prefix = lang == 'id' ? '/id' : ''
            add_page(prefix + path.sub(%r{\A/blog/}, '/articles/'),
                     { 'layout'=>'redirect', 'lang'=>lang, 'target'=>prefix + path })
          end
        end
        data.merge!('en_url'=>path, 'id_url'=>'/id'+path, 'lang'=>'en', 'prefix'=>'')
        data['title'] = site.data['translations']['en'][section] if data['layout']=='page'
        data['title'] = site.data['translations']['en']['fullcv'] if section=='cv'
        data['title'] = site.config['title'] if section=='home'
        next unless flags['multilingual']
        target = data['id_url']
        translated = data.merge('lang'=>'id','prefix'=>'/id','permalink'=>target)
        translated['title'] = data['title_id'] || case data['layout']
        when 'home' then "#{site.data['profile']['name']} | Portofolio Akademik"
        when 'page' then site.data['translations']['id'][section]
        when 'cv' then site.data['translations']['id']['fullcv']
        else data['title']
        end
        body = data['body_id'] || doc.content
        body = site.find_converter_instance(Jekyll::Converters::Markdown).convert(body) unless %w[page home cv].include?(data['layout'])
        add_page(section=='error' ? '/id/error/' : target,translated,body)
      end
      @site.data['links'] = base.reject { |d| d.data['section']=='error' }.map(&:url)
    end
  end
end
Liquid::Template.register_filter(Portfolio::Filters)

Jekyll::Hooks.register :site, :post_write do |site|
  # Use actual rendered URLs and visible text, including Markdown and localized menus.
  entries = (site.pages + site.collections.values.flat_map(&:docs)).filter_map do |d|
    next unless d.data['section'] && d.data['section']!='error' && d.output
    body = d.output[/<main\b[^>]*>(.*?)<\/main>/m, 1].to_s
    words = CGI.unescapeHTML(body.gsub(/<(script|svg)\b.*?<\/\1>/m,' ').gsub(/<[^>]+>/,' ')).split.join(' ')
    {'url'=>d.url,'title'=>d.data['title'],'lang'=>d.data['lang'],'section'=>d.data['section'],'text'=>words}
  end
  FileUtils.mkdir_p(site.in_dest_dir('assets/data'))
  Portfolio::Publications.write(site) if site.config['features']['publications']
  entries.group_by { |e| e['lang'] }.each do |lang,rows|
    raise "Missing titles or duplicate URLs in #{lang}" if rows.any? { |r| r['title'].to_s.empty? } || rows.uniq { |r| r['url'] }.size != rows.size
    File.binwrite(site.in_dest_dir("assets/data/search-#{lang}.json"), JSON.generate(rows))
  end
end
