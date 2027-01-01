# frozen_string_literal: true

module Portfolio
  module Citations
    TYPES = { 'article'=>'JOUR', 'conference'=>'CONF', 'book'=>'BOOK', 'chapter'=>'CHAP',
              'phdthesis'=>'THES', 'mastersthesis'=>'THES', 'techreport'=>'RPRT',
              'dataset'=>'DATA', 'software'=>'COMP' }.freeze
    TAGS = { 'TI'=>'title', 'PY'=>'year', 'JO'=>'journal', 'T2'=>'booktitle', 'PB'=>'publisher',
             'VL'=>'volume', 'IS'=>'number', 'DO'=>'doi', 'UR'=>'url', 'AB'=>'abstract' }.freeze

    def self.join_names(names, word)
      return names.join if names.size < 2
      comma = names.size > 2 || word == '&' ? ',' : ''
      "#{names[0...-1].join(', ')}#{comma} #{word} #{names.last}"
    end

    def self.build(row, names)
      type = TYPES[row['kind']] || TYPES[row['entrytype']] || 'GEN'
      ris = ["TY  - #{type}"]
      apa_names, ieee_names = [], []
      names.each do |name, first, last|
        initials = first.split.map { |s| "#{s[0]}." }.join(' ')
        ris << "#{row['author'] ? 'AU' : 'ED'}  - #{first.empty? ? name : "#{last}, #{first}"}"
        apa_names << (first.empty? ? name : "#{last}, #{initials}")
        ieee_names << (first.empty? ? name : "#{initials} #{last}")
      end
      TAGS.each { |tag, field| ris << "#{tag}  - #{row[field]}" if row[field] }
      %w[isbn issn].each { |field| ris << "SN  - #{row[field]}" if row[field] }
      row['tags'].each { |tag| ris << "KW  - #{tag}" }
      pages = row['pages'].to_s.split('–')
      ris << "SP  - #{pages.first}" unless pages.empty?
      ris << "EP  - #{pages.last}" if pages.size > 1
      author = join_names(apa_names, '&')
      author += names.size == 1 ? ' (Ed.)' : ' (Eds.)' if !row['author'] && !names.empty?
      title, venue, year, doi = row.values_at('title', 'venue', 'year', 'doi')
      url = doi ? "https://doi.org/#{doi}" : row['url']
      volume = row['volume'].to_s + (row['number'] ? "(#{row['number']})" : '')
      info = [venue, volume, row['pages']].compact.reject(&:empty?).join(', ')
      info = "In #{info}" if row['kind'] == 'conference' && !info.empty?
      apa = [author, year && "(#{year}).", "#{title.delete_suffix('.')}.", info.empty? ? nil : "#{info}.", url]
      ieee = [join_names(ieee_names, 'and'), "“#{title},”", venue]
      { 'volume'=>'vol.', 'number'=>'no.', 'pages'=>'pp.' }.each do |field, label|
        ieee << "#{label} #{row[field]}" if row[field]
      end
      ieee.push(year, doi && "doi: #{doi}")
      plain = [row['authors'].join(', '), title, info, year, url]
      { 'apa'=>apa.compact.reject(&:empty?).join(' '),
        'ieee'=>ieee.compact.reject(&:empty?).join(', ').sub(',”, ', ',” ') + '.',
        'plain'=>plain.compact.reject(&:empty?).join('. '),
        'ris'=>(ris + ['ER  - ', '']).join("\r\n"), 'bibtex'=>row['raw'] }
    end
  end
end
