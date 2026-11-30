require "js"

document = JS.global[:document]
button = document.getElementById("search_button")
button.addEventListener("click") { |event| WordleSearch.call(event) }

%w[exclude included correct_places].each do |id|
  document.getElementById(id).addEventListener("keydown") do |event|
    if event[:key].to_s == "Enter"
      event.preventDefault
      button.click
    end
  end
end
