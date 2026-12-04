require "js"

document = JS.global[:document]
button = document.getElementById("search_button")
button.addEventListener("click") { |event| WordleSearch.call(event) }
button[:disabled] = false
