import dts from 'rollup-plugin-dts'

// One module declaration file. `tsc --outFile` made ambient `declare module "cannon-es"` blocks, which only resolve for
// a package named cannon-es: for @threepipe/cannon-es the file was "not a module".
export default {
  input: './src/cannon-es.ts',
  output: { file: 'dist/cannon-es.d.ts', format: 'es' },
  plugins: [dts({ compilerOptions: { baseUrl: './src', removeComments: false } })],
}
