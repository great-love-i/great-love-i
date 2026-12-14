const config = await Bun.file(new URL("../app/config.json", import.meta.url)).json();

// Pop a lil' monogram in the terminal
console.info(config.ascii);
