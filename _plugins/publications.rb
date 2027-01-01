# frozen_string_literal: true

require_relative 'bibliography'
require 'json'
require 'fileutils'

module Portfolio
  module Publications
    module_function

    def generate(site)
      config = site.config.fetch('bibliography')
      bibliography = Bibliography.new(config)
      rows = bibliography.load(site.in_source_dir(config.fetch('directory')))
      rows.each do |row|
        cover = row['cover']
        next unless cover&.start_with?('/')
        path = cover.split(/[?#]/, 2).first
        next if File.file?(site.in_source_dir(path))
        bibliography.warnings << "#{row['key']}: missing cover #{path}, using default"
        row.delete('cover')
      end
      stats = {}
      { 'annual'=>'year', 'types'=>'kind', 'areas'=>'areas', 'venues'=>'venue' }.each do |series, field|
        counts = rows.flat_map { |r| Array(r[field]) }.reject(&:empty?).tally
        stats[series] = (field == 'year' ? counts.sort : counts.sort_by { |_, n| -n }).to_h
      end
      networks = { 'coauthors'=>network(rows, false), 'topics'=>network(rows, true),
                   'titles'=>rows.to_h { |row| [row['slug'], row['title']] } }
      site.data['generated'] = { 'publications'=>rows, 'networks'=>networks, 'statistics'=>stats }
      Jekyll.logger.info 'BibTeX:', "#{rows.size} publications from #{config['directory']}"
      bibliography.warnings.each { |warning| Jekyll.logger.warn 'BibTeX:', warning }
      rows
    end

    def network(rows, topics)
      nodes = Hash.new { |h, k| h[k] = [] }
      edges = Hash.new { |h, k| h[k] = [] }
      rows.each do |row|
        next unless topics || row['author']
        names = topics ? row['areas'] + row['tags'] : row['authors']
        ids = names.map do |name|
          # Do not conflate initials across publications.
          !topics && name.match?(/(?:\A|\s)[A-Z]\.?(?:\s|\z)/) ? "#{name} [#{row['key']}]" : name
        end.uniq.sort
        ids.each { |name| nodes[name] << row['slug'] }
        ids.combination(2) { |pair| edges[pair] << row['slug'] }
      end
      { 'nodes'=>nodes.sort_by { |_, slugs| -slugs.size }.to_h,
        'edges'=>edges.map { |(a, b), slugs| { 'a'=>a, 'b'=>b, 'weight'=>slugs.size, 'records'=>slugs } } }
    end

    def write(site)
      data = site.data.fetch('generated')
      rows = data.fetch('publications')
      files = {
        'publications'=>rows,
        'publication-search'=>rows.map { |row| row.except('raw', 'citations') },
        'network'=>data.fetch('networks'),
        'annual'=>data.dig('statistics', 'annual').map { |year, count| { 'year'=>year, 'count'=>count } }
      }
      files.each do |name, contents|
        File.binwrite(site.in_dest_dir("assets/data/#{name}.json"), JSON.generate(contents))
      end
    end
  end
end
