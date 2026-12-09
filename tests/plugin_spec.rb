# frozen_string_literal: true

require 'json'

# This plugin's tests, run with `./bin/trmnlp test` (add `--report report` for a page of every screen it drew).
# Docs: https://github.com/usetrmnl/trmnlp#testing-plugins
RSpec.describe 'Street Fighter Roster' do
  let(:sample_data) do
    JSON.parse(File.read(File.expand_path('../street_fighter_characters.json', __dir__)))
  end

  # Canned answers for the requests the plugin makes, its polling urls and its transform's own.
  let(:mocks) do
    {
      'https://hossain-khan.github.io/trmnl-street-fighter/street_fighter_characters.json' => {
        json: sample_data
      }
    }
  end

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
        screen = trmnl.render(view:, mocks:, custom_fields: long_fields)
        expect(screen).to have_text('Kimberly Jackson')
        expect(screen).to have_no_overflow
        expect(screen).to have_no_problems
      end

      it "scales cleanly for TRMNL X landscape and portrait in #{view} view" do
        long_fields = custom_fields.merge('mode' => 'specific_character', 'character' => 'Kimberly Jackson')
        %i[landscape portrait].each do |orientation|
          screen = trmnl.render(view:, device: :v2, orientation:, mocks:, custom_fields: long_fields)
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
        screen = trmnl.render(view: 'full', **opts, mocks:, custom_fields: cammy_fields)
        expect(screen).to have_text('M. Bison')
        expect(screen).to have_no_overflow
        expect(screen).to have_no_problems
      end
    end

    it 'displays accurate mainline games count for veterans and singular 1 GAME' do
      ryu_screen = trmnl.render(view: 'full', mocks:, custom_fields:)
      expect(ryu_screen).to have_text('7 GAMES')

      kim_fields = custom_fields.merge('mode' => 'specific_character', 'character' => 'Kimberly Jackson')
      kim_screen = trmnl.render(view: 'full', mocks:, custom_fields: kim_fields)
      expect(kim_screen).to have_text('1 GAME')
      expect(kim_screen).not_to have_text('1 GAMES')
    end

    it 'does not match Street Fighter IV-only characters when game_era is Street Fighter V' do
      sf5_fields = custom_fields.merge('game_era' => 'Street Fighter V', 'mode' => 'specific_character', 'character' => 'Abel')
      screen = trmnl.render(view: 'full', mocks:, custom_fields: sf5_fields)
      expect(screen).not_to have_text('Abel')
      expect(screen).to have_no_overflow
      expect(screen).to have_no_problems
    end
  end

  context 'data variation scenarios' do
    let(:polling_url) { 'https://hossain-khan.github.io/trmnl-street-fighter/street_fighter_characters.json' }
    let(:devices) { %i[og_png og_bwry v2 amazon_kindle_2024] }
    let(:orientations) { %i[landscape portrait] }
    let(:views) { %w[full half_horizontal half_vertical quadrant] }

    def mocks_with_characters(chars)
      { polling_url => { json: sample_data.merge('characters' => chars) } }
    end

    let(:scenarios) do
      [
        {
          name: 'empty_no_data',
          mocks: mocks_with_characters([]),
          fields: custom_fields.merge('mode' => 'daily_fighter', 'character' => ''),
          expected_text: 'Ryu'
        },
        {
          name: 'minimal_short_values',
          mocks: mocks,
          fields: custom_fields.merge('mode' => 'specific_character', 'character' => 'Ed'),
          expected_text: 'Ed'
        },
        {
          name: 'long_unbreakable_text',
          mocks: mocks_with_characters([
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
          ]),
          fields: custom_fields.merge(
            'mode' => 'specific_character',
            'character' => 'Bartholomew-Kuma',
            'custom_title' => 'Street Fighter Ultimate Championship Roster'
          ),
          expected_text: 'Bartholomew-Kuma'
        },
        {
          name: 'dense_high_volume',
          mocks: mocks,
          fields: custom_fields.merge('mode' => 'specific_character', 'character' => 'Zeku'),
          expected_text: 'Zeku'
        },
        {
          name: 'toggles_disabled',
          mocks: mocks,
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
