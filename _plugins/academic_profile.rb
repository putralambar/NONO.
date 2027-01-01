# frozen_string_literal: true

module Portfolio
  module AcademicProfile
    FIRST_INTERESTS = 6
    BIO_TOPICS = 3
    module_function

    # The catalog arrives newest first. Count a topic once per work and
    # preserve its first spelling so the publication filters can use it.
    def topics(rows)
      field = rows.any? { |row| row['areas'].any? } ? 'areas' : 'tags'
      labels = {}
      counts = Hash.new(0)
      rows.each do |row|
        row[field].uniq(&:downcase).each do |label|
          id = label.downcase
          labels[id] ||= label
          counts[id] += 1
        end
      end
      labels.keys.each_with_index.sort_by { |id, pos| [-counts[id], pos] }.map do |id, _|
        { 'name'=>labels[id], 'count'=>counts[id], 'filter'=>field == 'areas' ? 'area' : 'q' }
      end
    end

    def list(names, lang)
      return names.first if names.size < 2
      conjunction = lang == 'id' ? 'dan' : 'and'
      comma = names.size > 2 ? ',' : ''
      "#{names[0...-1].join(', ')}#{comma} #{conjunction} #{names.last}"
    end

    def generate(site)
      data = site.data
      generated = data.fetch('generated')
      rows = generated.fetch('publications')
      areas = topics(rows)
      dictionary = data.fetch('research_terms', {})
      areas.each { |area| area['name_id'] = dictionary.fetch(area['name'].downcase, area['name']) }
      generated['topics'] = areas
      profile = data.fetch('profile').dup
      name = profile.fetch('name')
      institution = profile['institution']
      affiliation = [name, institution].compact.join(', ')
      en = areas.first(FIRST_INTERESTS).map { |topic| topic['name'] }
      id = areas.first(FIRST_INTERESTS).map { |topic| topic['name_id'] }
      profile['interests'] = en
      profile['interests_id'] = id
      if areas.empty?
        profile['bio'] = [profile['program'], institution].compact.join(' · ')
        profile['bio_id'] = profile['bio']
        profile['description'] = "Academic portfolio of #{affiliation}."
        profile['description_id'] = "Portofolio akademik #{affiliation}."
      else
        focus = list(en.first(BIO_TOPICS), 'en')
        focus_id = list(id.first(BIO_TOPICS), 'id')
        profile['bio'] = "My research focuses on #{focus}."
        profile['bio_id'] = "Saya meneliti #{focus_id}."
        profile['description'] = "#{affiliation}. Research on #{focus}."
        profile['description_id'] = "#{affiliation}. Penelitian tentang #{focus_id}."
      end
      data['profile'] = profile
      site.config['description'] = profile['description']
      selected = rows.select { |row| row['selected'] }
      brief = selected.empty? ? rows.first(3) : selected
      generated['cv_keys'] = brief.map { |row| row['key'] }
      generated['cv_types'] = brief.map { |row| row['kind'] }.uniq
    end
  end
end
