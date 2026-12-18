# frozen_string_literal: true

require 'json'

# This plugin's tests, run with `./bin/trmnlp test` (add `--report report` for a page of every screen it drew).
# Docs: https://github.com/usetrmnl/trmnlp#testing-plugins
RSpec.describe 'Street Fighter Roster' do
  let(:polling_url_pattern) { %r{\Ahttps://api\.trmnl\.us/street-fighter/v1/fighter} }

  let(:sample_data) do
    JSON.parse(File.read(File.expand_path('../street_fighter_characters.json', __dir__)))
  end

  def short_archetype(arch)
    return 'ALL-ROUNDER' unless arch

    a = arch.downcase
    return 'GRAPPLER' if a.include?('grappler')
    return 'SHOTO' if a.include?('shoto')
    return 'ZONER' if a.include?('zoner') || a.include?('zoning')
    return 'RUSHDOWN' if a.include?('rushdown')
    return 'BRAWLER' if a.include?('brawler')
    return 'NINJA' if a.include?('ninja')
    return 'BOXER' if a.include?('boxer')
    return 'TRICKSTER' if a.include?('trickster')

    'ALL-ROUNDER'
  end

  def clean_bio_value(val)
    return '' unless val

    stripped = val.to_s.gsub(/\s*\[[^\]]*\]/, '').gsub(/\s*\([^)]*\)/, '')
    stripped.split('/').last.to_s.strip
  end

  def soft_wrap_long_tokens(val)
    return '' unless val

    val.to_s.gsub(/\S{23,}/) { |tok| tok.gsub(/(.{12})/, "\\1\u200B") }
  end

  def build_story_short(full_story)
    story = full_story.to_s.strip
    return story if story.length <= 220

    sentences = story.scan(/(?:[A-Z]\.\s*|[^.!?])+[.!?]+/)
    built = ''
    sentences.each do |sentence|
      candidate = (built.empty? ? '' : "#{built} ") + sentence.strip
      break if candidate.length > 220

      built = candidate
    end
    built.empty? ? "#{story[0, 217].sub(/\s+\S*$/, '')}..." : built
  end

  # Shapes a raw roster entry into the exact ~1.5 KB payload returned by
  # https://api.trmnl.us/street-fighter/v1/fighter
  def fighter_payload(chosen)
    profile = chosen['profile'] || {}
    stats = chosen['gameplay_stats'] || {}
    sf5 = stats['sf5'] || {}
    sf6 = stats['sf6'] || {}
    sf4 = stats['sf4'] || {}
    sf2 = stats['sf2'] || {}
    moves = chosen['signature_moves'] || {}
    media = chosen['media'] || {}

    power = sf5['power'] || (stats['archetype']&.include?('Grappler') ? 5 : 3)
    health = sf5['health'] || 3
    mobility = sf5['mobility'] || 3
    technique = sf5['technique'] || 3
    range = sf5['range'] || (stats['archetype']&.include?('Zon') ? 5 : 3)
    debut_year = chosen['debut_game'].to_s[/\d{4}/] || '1987'
    special_moves = Array(moves['special_moves']).first(4)
    super_arts = Array(moves['super_arts_and_ultras']).first(2)
    likes = Array(profile['likes']).first(2).map { |v| clean_bio_value(v) }.reject(&:empty?).join(', ')
    dislikes = Array(profile['dislikes']).first(2).map { |v| clean_bio_value(v) }.reject(&:empty?).join(', ')

    {
      'has_data' => true,
      'character' => {
        'id' => chosen['id'],
        'name' => chosen['name'],
        'epithet' => soft_wrap_long_tokens(chosen['epithet'] || 'Street Fighter'),
        'archetype' => stats['archetype'] || 'Balanced Fighter',
        'archetype_short' => short_archetype(stats['archetype']),
        'birthplace' => profile['birthplace'] || 'Unknown',
        'birthdate' => profile['birthdate'] || '',
        'height' => clean_bio_value(profile['height']),
        'weight' => clean_bio_value(profile['weight']),
        'blood_type' => profile['blood_type'] || '',
        'fighting_style' => soft_wrap_long_tokens(profile['fighting_style'] || 'Martial Arts'),
        'occupation' => profile['occupation_or_affiliation'] || '',
        'debut_game' => chosen['debut_game'] || 'Street Fighter',
        'debut_year' => debut_year,
        'likes' => likes,
        'dislikes' => dislikes,
        'story' => chosen['story'] || '',
        'story_short' => build_story_short(chosen['story']),
        'special_moves' => special_moves,
        'special_move_primary' => soft_wrap_long_tokens(special_moves.first || 'Special Move'),
        'super_arts' => super_arts,
        'image_url' => media['character_image_gh_url'] || media['character_image_url'] || '',
        'vitality_hp' => sf6['vitality_hp'] || sf5['vitality_hp'] || sf4['vitality_hp'] || sf2['vitality'] || 10_000,
        'power' => power,
        'health' => health,
        'mobility' => mobility,
        'technique' => technique,
        'range' => range,
        'power_pct' => power * 20,
        'health_pct' => health * 20,
        'mobility_pct' => mobility * 20,
        'technique_pct' => technique * 20,
        'range_pct' => range * 20,
        'ease_of_use' => sf6['ease_of_use'] || (sf5['technique'].to_i >= 4 ? 'Hard' : (sf5['technique'] && sf5['technique'] <= 2 ? 'Easy' : 'Normal')),
        'effective_range' => sf6['effective_range'] || (sf5['range'].to_i >= 4 ? 'Long-Range' : (sf5['range'] && sf5['range'] <= 2 ? 'Close-Range' : 'Mid-Range')),
        'games_count' => chosen['mainline_games_count'] || Array(chosen['mainline_games'] || chosen['games_appeared']).length
      }
    }
  end

  def mocks_for_character(name_or_hash)
    chosen = if name_or_hash.is_a?(Hash)
               name_or_hash
             else
               query = name_or_hash.to_s.downcase
               sample_data['characters'].find do |c|
                 c['id'].to_s.downcase == query || c['name'].to_s.downcase.include?(query)
               end || sample_data['characters'].first
             end
    { polling_url_pattern => { json: fighter_payload(chosen) } }
  end

  # Canned answer for the gateway polling URL (defaults to Ryu).
  let(:mocks) { mocks_for_character('ryu') }

  # The values of the custom fields in src/settings.yml to test with.
  # Note: TRMNL saves boolean fields as strings ("true" / "false").
  let(:custom_fields) do
    {
      'mode' => 'daily_fighter',
      'character' => 'ryu',
      'game_era' => 'all_games',
      'show_stats' => 'true',
      'show_lore' => 'true',
      'custom_title' => 'Street Fighter'
    }
  end

  # Every view on TRMNL's devices (OG 1-bit/2-bit, X, landscape & portrait), dark mode,
  # API failures, select/boolean options, cut text, blank screens, leaked values, and transform limits.
  it_behaves_like 'a publishable recipe'

  context 'with sample data' do
    %w[full half_horizontal half_vertical quadrant].each do |view|
      it "renders the #{view} view without overflow or problems" do
        screen = trmnl.render(view:, mocks:, custom_fields:)
        expect(screen).to have_text('Ryu')
        expect(screen).to have_no_overflow
        expect(screen).to have_no_problems
      end
    end

    it 'renders cleanly at large text scale without overflow' do
      screen = trmnl.render(view: 'full', text_scale: 'large', mocks:, custom_fields:)
      expect(screen).to have_text('Ryu')
      expect(screen).to have_no_overflow
      expect(screen).to have_no_problems
    end

    it 'hides attribute gauges when show_stats is disabled' do
      screen = trmnl.render(view: 'full', mocks:, custom_fields: custom_fields.merge('show_stats' => 'false'))
      expect(screen).to have_text('Ryu')
      expect(screen).not_to have_text('POWER')
      expect(screen).to have_no_overflow
      expect(screen).to have_no_problems
    end

    it 'hides character lore when show_lore is disabled' do
      screen = trmnl.render(view: 'full', mocks:, custom_fields: custom_fields.merge('show_lore' => 'false'))
      expect(screen).to have_text('Ryu')
      expect(screen).not_to have_text('Orphaned as a child')
      expect(screen).to have_no_overflow
      expect(screen).to have_no_problems
    end

    %w[full half_horizontal half_vertical quadrant].each do |view|
      it "fits long fighter names cleanly in #{view} view" do
        long_fields = custom_fields.merge('mode' => 'specific_character', 'character' => 'Kimberly Jackson')
        screen = trmnl.render(view:, mocks: mocks_for_character('Kimberly Jackson'), custom_fields: long_fields)
        expect(screen).to have_text('Kimberly Jackson')
        expect(screen).to have_no_overflow
        expect(screen).to have_no_problems
      end

      it "scales cleanly for TRMNL X landscape and portrait in #{view} view" do
        long_fields = custom_fields.merge('mode' => 'specific_character', 'character' => 'Kimberly Jackson')
        %i[landscape portrait].each do |orientation|
          screen = trmnl.render(view:, device: :v2, orientation:, mocks: mocks_for_character('Kimberly Jackson'), custom_fields: long_fields)
          expect(screen).to have_text('Kimberly Jackson')
          expect(screen).to have_no_overflow
          expect(screen).to have_no_problems
        end
      end
    end

    it 'keeps initials like M. Bison intact in story_short and clamps cleanly in X portrait' do
      cammy_fields = custom_fields.merge('mode' => 'specific_character', 'character' => 'Cammy')
      [
        { device: :og_png, orientation: :landscape },
        { device: :v2, orientation: :landscape },
        { device: :v2, orientation: :portrait }
      ].each do |opts|
        screen = trmnl.render(view: 'full', **opts, mocks: mocks_for_character('Cammy'), custom_fields: cammy_fields)
        expect(screen).to have_text('M. Bison')
        expect(screen).to have_no_overflow
        expect(screen).to have_no_problems
      end
    end

    it 'displays accurate mainline games count for veterans and singular 1 GAME' do
      ryu_screen = trmnl.render(view: 'full', mocks:, custom_fields:)
      expect(ryu_screen).to have_text('7 GAMES')

      kim_fields = custom_fields.merge('mode' => 'specific_character', 'character' => 'Kimberly Jackson')
      kim_screen = trmnl.render(view: 'full', mocks: mocks_for_character('Kimberly Jackson'), custom_fields: kim_fields)
      expect(kim_screen).to have_text('1 GAME')
      expect(kim_screen).not_to have_text('1 GAMES')
    end

    it 'renders graceful error state when gateway returns has_data false' do
      empty_mocks = { polling_url_pattern => { json: { 'has_data' => false } } }
      screen = trmnl.render(view: 'full', mocks: empty_mocks, custom_fields:)
      expect(screen).to have_text('CHALLENGER WAITING')
      expect(screen).to have_no_overflow
      expect(screen).to have_no_problems
    end
  end

  context 'data variation scenarios' do
    let(:devices) { %i[og_png og_bwry v2 amazon_kindle_2024] }
    let(:orientations) { %i[landscape portrait] }
    let(:views) { %w[full half_horizontal half_vertical quadrant] }

    let(:scenarios) do
      [
        {
          name: 'empty_no_data',
          mocks: mocks_for_character('ryu'),
          fields: custom_fields.merge('mode' => 'daily_fighter', 'character' => ''),
          expected_text: 'Ryu'
        },
        {
          name: 'minimal_short_values',
          mocks: mocks_for_character('Ed'),
          fields: custom_fields.merge('mode' => 'specific_character', 'character' => 'Ed'),
          expected_text: 'Ed'
        },
        {
          name: 'long_unbreakable_text',
          mocks: mocks_for_character(
            {
              'id' => 'test-long',
              'name' => 'Bartholomew-Kuma',
              'epithet' => 'UnstoppableIntercontinentalGrandmasterOfTheCrimsonDragonFist',
              'games_appeared' => ['Street Fighter 6'],
              'mainline_games' => ['Street Fighter 6'],
              'mainline_games_count' => 1,
              'debut_game' => 'Street Fighter 6 (2023)',
              'profile' => {
                'birthplace' => 'JAPAN (RAISED IN METRO CITY, USA)',
                'height' => '6\'5"',
                'weight' => '245 lbs',
                'blood_type' => 'AB',
                'fighting_style' => 'Supercalifragilisticexpialidocious Martial Arts & Grappling',
                'likes' => ['UltramarathonRunning', 'ChampionshipTournaments'],
                'dislikes' => ['Procrastination', 'Miscommunication']
              },
              'story' => 'A legendary wandering fighter whose extraordinary techniques span continents and generations across every major Street Fighter tournament.',
              'signature_moves' => {
                'special_moves' => ['SuperUltraHyperTornadoKick', 'Thunderclap', 'RisingUppercut', 'PsychoCrusher'],
                'super_arts_and_ultras' => ['FinalAtomicBusterSupreme']
              },
              'gameplay_stats' => {
                'archetype' => 'All-Rounder / Shoto',
                'sf5' => { 'power' => 5, 'health' => 4, 'mobility' => 3, 'technique' => 4, 'range' => 5 },
                'sf6' => { 'vitality_hp' => 10500, 'effective_range' => 'Long-Range', 'ease_of_use' => 'Hard' }
              },
              'media' => {
                'character_image_gh_url' => 'https://hossain-khan.github.io/trmnl-street-fighter/assets/characters/ryu.webp'
              }
            }
          ),
          fields: custom_fields.merge(
            'mode' => 'specific_character',
            'character' => 'Bartholomew-Kuma',
            'custom_title' => 'Street Fighter Ultimate Championship Roster'
          ),
          expected_text: 'Bartholomew-Kuma'
        },
        {
          name: 'dense_high_volume',
          mocks: mocks_for_character('Zeku'),
          fields: custom_fields.merge('mode' => 'specific_character', 'character' => 'Zeku'),
          expected_text: 'Zeku'
        },
        {
          name: 'toggles_disabled',
          mocks: mocks_for_character('Chun-Li'),
          fields: custom_fields.merge(
            'mode' => 'specific_character',
            'character' => 'Chun-Li',
            'show_stats' => 'false',
            'show_lore' => 'false',
            'game_era' => 'Street Fighter V'
          ),
          expected_text: 'Chun-Li'
        }
      ]
    end

    scenarios_meta = [
      { name: 'empty_no_data', expected_text: 'Ryu' },
      { name: 'minimal_short_values', expected_text: 'Ed' },
      { name: 'long_unbreakable_text', expected_text: 'Bartholomew-Kuma' },
      { name: 'dense_high_volume', expected_text: 'Zeku' },
      { name: 'toggles_disabled', expected_text: 'Chun-Li' }
    ]

    scenarios_meta.each do |meta|
      %i[og_png og_bwry v2 amazon_kindle_2024].each do |device|
        %i[landscape portrait].each do |orientation|
          it "renders #{meta[:name]} on #{device} #{orientation} without cut text or overflow" do
            scenario = scenarios.find { |s| s[:name] == meta[:name] }
            %w[full half_horizontal half_vertical quadrant].each do |view|
              screen = trmnl.render(view:, device:, orientation:, mocks: scenario[:mocks], custom_fields: scenario[:fields])
              expect(screen).to have_text(meta[:expected_text])
              expect(screen).to have_no_cut_text
              expect(screen).to have_no_overflow
              expect(screen).to have_no_problems
            end
          end
        end
      end
    end
  end
end
