module WordleSearch
  def self.call(event)
    event.preventDefault if event.respond_to?(:preventDefault)
    document = JS.global[:document]
    exclude = document.getElementById("exclude")[:value].to_s
    included = document.getElementById("included")[:value].to_s
    correct_places = document.getElementById("correct_places")[:value].to_s
    matched = Dictionary.search exclude, included, correct_places.gsub('*', '\w')

    frequency_chars = matched.join
      .chars
      .tally
      .sort_by { _2 }
      .reverse
      .take(5)
      .map { _1[0] }
      .join

    candidates_html = matched
      .sort_by do |word|
        (word.chars & frequency_chars.chars).length
      end
      .reverse
      .take(16)
      .map do |word|
        highlighted_word = word.chars.map.with_index do |char, i|
          highlight_char correct_places[i], included, frequency_chars, char
        end.join

        candidate_html(word, highlighted_word)
      end.join

    document.getElementById("result")[:innerHTML] = <<~END_HTML
      <div>
        <div
          class="text-center"
        >
          #{matched.length} candidates found
        </div>
        #{candidates_html}
      </div>
    END_HTML

  end

  private

  def self.highlight_char(correct_place, included, frequency_chars, char)
    color_class =
      if correct_place == char
        "text-green-500"
      elsif included.include? char
        "text-red-500"
      elsif frequency_chars.include? char
        "text-yellow-500"
      else
        ""
      end

    "<span class='inline-flex w-[0.9em] justify-center #{color_class}'>#{char}</span>"
  end

  def self.candidate_html(word, highlighted_word) = <<~END_HTML
    <div
      class="w-fit mx-auto text-center text-4xl leading-loose uppercase"
    >
      <a
        class="inline-flex justify-center gap-[0.35em]"
        href="https://www.merriam-webster.com/dictionary/#{word}"
        target="_blank">#{highlighted_word}</a>
    </div>
  END_HTML
end
