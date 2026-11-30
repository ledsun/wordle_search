async function startRuby() {
  const runtime = 'runtime/ruby-4.0.10.wasm';
  const response = await fetch(runtime);
  if (!response.ok) throw new Error(`Could not load ${runtime}`);
  const wasmMime = response.headers.get('Content-Type')?.split(';')[0] === 'application/wasm';
  const module = WebAssembly.compileStreaming && wasmMime
    ? await WebAssembly.compileStreaming(response)
    : await WebAssembly.compile(await response.arrayBuffer());
  const { vm } = await window['ruby-wasm-wasi'].DefaultRubyVM(module);
  const sources = await Promise.all(['dictionary.rb', 'wordle_search.rb', 'main.rb'].map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load ${path}`);
    return response.text();
  }));
  for (const source of sources) vm.eval(source);
}

startRuby().catch((error) => {
  document.getElementById('result').textContent = 'Could not start search. Please reload.';
  console.error(error);
});
