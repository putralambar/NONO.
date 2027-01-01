# frozen_string_literal: true

require_relative 'bib_reader'
require_relative 'citations'

module Portfolio
  class Bibliography
    TYPES = {
      'article'=>'article', 'inproceedings'=>'conference', 'conference'=>'conference',
      'book'=>'book', 'inbook'=>'chapter', 'incollection'=>'chapter',
      'dataset'=>'dataset', 'software'=>'software', 'preprint'=>'preprint'
    }.freeze
    LINKS = %w[url pdf code dataset supplementary preview cover purchase slides poster video
               repository documentation demo download project_url].freeze
    ALIASES = {
      'cover'=>%w[cover_url coverurl image image_url thumbnail],
      'description'=>%w[deskripsi synopsis sinopsis], 'abstract'=>%w[abstrak],
      'summary'=>%w[ringkasan], 'contents'=>%w[toc table_of_contents],
      'url'=>%w[publisher_url], 'preview'=>%w[preview_url], 'purchase'=>%w[purchase_url buy_url],
      'pdf'=>%w[pdf_url], 'code'=>%w[code_url], 'dataset'=>%w[dataset_url],
      'repository'=>%w[github], 'journal'=>%w[journaltitle], 'number'=>%w[issue],
      'address'=>%w[location], 'language'=>%w[langid]
    }.freeze
    FIELDS = %w[title author editor year month journal booktitle publisher volume number pages
                doi abstract keywords isbn issn selected indexing quartile license language
                research_area summary school institution description description_id abstract_id
                summary_id contents contents_id edition series chapter address organization
                version format note eprint archiveprefix] + LINKS
    MONTHS = %w[jan feb mar apr may jun jul aug sep oct nov dec].freeze
    ACCENTS = "'\x60\"^~=.cuvHrk".chars.zip("\u0301\u0300\u0308\u0302\u0303\u0304\u0307\u0327\u0306\u030c\u030b\u030a\u0328".chars).to_h
    LETTERS = { 'ss'=>'ß', 'ae'=>'æ', 'AE'=>'Æ', 'oe'=>'œ', 'o'=>'ø', 'aa'=>'å', 'l'=>'ł' }.freeze

    attr_reader :warnings

    def initialize(config)
      @aliases = Array(config['author_aliases']).flat_map { |s| persons(s).map { |name,| name.downcase } }
      @warnings = []
    end

    def load(directory)
      raise "Missing bibliography directory #{directory}" unless Dir.exist?(directory)
      reader = BibReader.new
      entries = Dir.children(directory).grep(/\.bib\z/i).sort.flat_map do |file|
        reader.read(File.read(File.join(directory, file), encoding: 'bom|utf-8'), file)
      end
      normalize(entries)
    end

    def normalize(entries)
      parents = entries.to_h { |entry| [entry.key, canonical_fields(entry.fields)] }
      seen = Hash.new { |hash, kind| hash[kind] = {} }
      rows = []
      entries.each do |entry|
        fields = entry.fields
        next if %w[true yes 1].include?(fields['private'].to_s.downcase) || fields['published'].to_s.downcase == 'false'
        row = record(entry, inherit(canonical_fields(fields), parents, [entry.key]))
        identities = { 'key'=>row['slug'], 'doi'=>row['doi'] }
        if row['year']
          identities['title/year'] = row['title'].downcase.unicode_normalize(:nfkd).gsub(/[^[:alnum:]]/, '') + row['year']
        end
        duplicate = identities.compact.any? do |kind, id|
          previous = seen[kind][id]
          next false unless previous
          @warnings << "#{entry.key}: duplicate #{kind} with #{previous['key']}"
          if kind == 'key' && previous['raw'] != entry.raw
            raise "Conflicting citation key or URL slug: #{entry.key}"
          end
          kind != 'title/year'
        end
        next if duplicate
        identities.compact.each { |kind, id| seen[kind][id] = row }
        rows << row
      end
      rows.each_with_index.sort_by { |row, i| [-row['sort'], i] }.map(&:first)
    end

    private

    def inherit(fields, parents, chain)
      ref = fields['crossref']
      return fields unless ref
      raise "Invalid crossref #{ref}" if chain.include?(ref) || !parents.key?(ref)
      parent = inherit(parents[ref], parents, chain + [ref])
      base = parent.except('title', 'author', 'doi', 'url', 'abstract', 'summary', 'description',
                           'abstract_id', 'description_id', 'summary_id', 'selected', 'contents', 'contents_id',
                           'note', 'pdf', 'code', 'dataset', 'supplementary', 'slides', 'poster', 'video')
      base['booktitle'] ||= parent['title'] if parent['title']
      base.merge(fields)
    end

    def clean(value)
      value.split.join(' ')
           .gsub(/\\(['"\x60^~=.cuvHrk])\s*\{?(\p{L})\}?/) { $2 + ACCENTS.fetch($1) }
           .gsub(/\\(ss|ae|AE|oe|o|aa|l)(?![a-zA-Z])/) { LETTERS.fetch($1) }
           .gsub(/\\([%&_#$])/, '\1').delete('{}').unicode_normalize.strip
    end

    def persons(value)
      depth = 0
      parts = [+'']
      value.to_s.split.each do |word|
        if depth.zero? && word.casecmp?('and')
          parts << +''
        else
          depth += word.count('{') - word.count('}')
          parts.last << ' ' unless parts.last.empty?
          parts.last << word
        end
      end
      parts.reject(&:empty?).map do |part|
        name = clean(part)
        next [name, '', ''] if part.start_with?('{') && part.end_with?('}')
        if name.include?(',')
          bits = name.split(',').map(&:strip)
          first = bits.pop.to_s
          last = bits.join(' ')
        else
          first, _, last = name.rpartition(' ')
        end
        ["#{first} #{last}".strip, first, last]
      end
    end

    # Normalize aliases before crossrefs so a chapter can override the book's cover.
    def canonical_fields(fields)
      result = fields.slice(*FIELDS, 'crossref').reject { |_, value| value.strip.empty? }
      ALIASES.each do |field, names|
        next if result.key?(field)
        value = fields.values_at(*names).compact.find { |v| !v.strip.empty? }
        result[field] = value if value
      end
      result
    end

    def record(entry, fields)
      key = entry.key
      slug = key.downcase.gsub(/[^a-z0-9_-]+/, '-').gsub(/\A-+|-+\z/, '')
      row = fields.slice(*FIELDS).transform_values { |v| clean(v) }.reject { |_, v| v.empty? }
      raise "#{key}: supply an ASCII citation key and title" if slug.empty? || !row['title']
      %w[author year doi].each { |field| @warnings << "#{key}: missing #{field}" unless row[field] }
      raise "#{key}: expected four-digit year" if row['year'] && !row['year'].match?(/\A\d{4}\z/)
      LINKS.each do |link|
        next unless row[link]
        next if row[link].match?(%r{\A(?:https?://[^/\s"<>\\]+|/(?![/\\]))[^\s"<>\\]*\z})
        raise "#{key}: unsafe #{link}" unless link == 'cover'
        row.delete(link)
        @warnings << "#{key}: ignored invalid cover URL"
      end
      if row['doi']
        row['doi'] = row['doi'].sub(%r{\A(?:https?://(?:dx\.)?doi\.org/|doi:\s*)}i, '').downcase
        raise "#{key}: check DOI" unless row['doi'].match?(%r{\A10\.\d{4,9}/[^\s"<>?#]+\z})
      end
      names = persons(row['author'] ? fields['author'] : fields['editor'])
      authors = names.map(&:first)
      kind = TYPES.fetch(entry.type, 'other')
      # Some book catalogs export books as @misc. Keep the original type for export.
      kind = 'book' if entry.type == 'misc' && entry.file.casecmp?('books.bib')
      kind = 'preprint' if kind == 'other' && entry.file.casecmp?('preprints.bib')
      month = row['month'].to_s.downcase[0, 3]
      number = MONTHS.include?(month) ? MONTHS.index(month) + 1 : month.to_i
      row.merge!('key'=>key, 'slug'=>slug, 'entrytype'=>entry.type, 'raw'=>entry.raw,
                 'kind'=>kind, 'authors'=>authors, 'owners'=>authors.select { |n| @aliases.include?(n.downcase) },
                 'selected'=>%w[true yes 1].include?(row['selected'].to_s.downcase),
                 'venue'=>row.values_at('journal', 'booktitle', 'publisher', 'school', 'institution', 'organization', 'archiveprefix').compact.first.to_s,
                 'sort'=>row['year'].to_i * 100 + number)
      row['pages'] = row['pages'].gsub(/(?<=\d)-+(?=\d)/, '–') if row['pages']
      { 'tags'=>'keywords', 'areas'=>'research_area' }.each do |name, field|
        row[name] = row[field].to_s.split(/[,;]/).map(&:strip).reject(&:empty?).uniq
      end
      %w[contents contents_id].each do |field|
        next unless row[field]
        row[field] = fields[field].split(/[;|\n]/).map { |part| clean(part) }.reject(&:empty?)
      end
      row['citations'] = Citations.build(row, names)
      row
    end
  end
end
