import resolve from '@rollup/plugin-node-resolve';

export default {
  input: 'src/Cursor.js',
  output: [
    {
      file: 'dist/obix-component-cursor.js',
      format: 'umd',
      name: 'OBIXCursor',
      globals: {
        '@obinexusltd/obix-core': 'OBIXCore',
        '@obinexusltd/obix-holo-core': 'HolographicCore'
      }
    },
    {
      file: 'dist/obix-component-cursor.min.js',
      format: 'umd',
      name: 'OBIXCursor'
    },
    {
      file: 'dist/obix-component-cursor.esm.js',
      format: 'es'
    }
  ],
  plugins: [
    resolve({
      preferBuiltins: false
    })
  ],
  external: [
    '@obinexusltd/obix-core',
    '@obinexusltd/obix-holo-core'
  ]
};