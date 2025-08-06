(async () => {
  const PATH = require('path')
  const isDev = process.argv.includes('-dev')

  const smith = require('../lib')({
    watch: isDev,
    debug: true,

    srcDir: PATH.join(__dirname, 'src'),
    distDir: PATH.join(__dirname, 'dist'),

    fingerprint: true,
    banner: async () => ``
      + `[${process.env.npm_package_name}]`
      + `[${process.env.npm_package_version}]`
      + `[${await smith.getGitCommit()}]`
      + `[${smith.nowTs()}]`,

    specialBrowserTargets: [ 'chrome56' ],
    define: {
      'process.env.NODE_ENV': `'${isDev ? 'development' : 'production' }'`,
      'process.env.__a': `'pass'`,
      'process.env.__b': `'fail'`,
      'process.env.ejsFoo': 'foo',
      '</head>': `<script>window.__headInjectFoo = 'foo'</script></head>`,
      '__purp': `purple;`,
      '__image_host': `https://picsum.photos`,
    },

    alias: {
      core: PATH.resolve(__dirname, 'src', 'core'),
      components: PATH.resolve(__dirname, 'src', 'components'),
      styles: PATH.join(__dirname, 'src', 'styles'),
      api: PATH.join(__dirname, 'src', 'api'),
    },

    serviceWorker: {
      routes: [
        {
          url: /https?\:\/\/www\.example\.com\/.*/,
          data: { fakeResult: 1 },
        },
        // {
        //   url: `https://www.example.com/api/v1/foo`,
        //   data: { fakeResult: 2 },
        // },
        {
          url: /\/movies\.json/,
          data: [ { title: 'movie1' }, { title: 'movie2' } ],
          delay: 2000,
        },
        // {
        //   url: /\.json$/,
        //   data: [ { title: 'movie3' }, { title: 'movie4' } ],
        // },
      ],
    },
  })

  if(isDev) smith.clearTerminal()
  console.log(`----------------[ ${process.env.npm_package_name} build.js ]-------------------`)
  await smith.cleanDist()

  await smith.bundle({
    srcPath: './App.jsx',
    distPath: './bundle.js',
    assets: {
      'scss': './styles.css',
      '(woff|woff2|otf)': ({ name }) => `./fonts/${name}`,
      '(jpg|jpeg|png|svg)': ({ name }) => `./img/${name}`,
    },
    define: {
      'process.env.__b': `'pass'`,
    },
  })

  await smith.ejs({
    srcPath: './index.ejs',
    distPath: './index.html',
    locals: async () => ({
      STYLES_HREF: '/styles.css',
      BUNDLE_HREF: '/bundle.js',
      SEED_JS: await smith.babelify({ srcPath: './seed.js' }),
      SPLASH_CSS: await smith.scssify({ srcPath: './styles/splash.scss' }),
      WIDGET_JS: '/widget.js',
      WIDGET_CSS: '/widget.css',
      TS_BUNDLE_HREF: '/ts-bundle.js',
    }),
    watchFiles: [
      smith.srcPath('./seed.js'),
      smith.srcPath('./styles/splash.scss'),
    ],
  }) 

  await smith.ejs({
    tag: 'ssi',
    srcPath: './static/header.ejs',
    distPath: './static/header.html',
    watchFiles: [
      smith.srcPath('./static/header2.ejs'),
    ],
  })

  await smith({
    tag: 'mock',
    srcPath: '../mock/foo.json',
    distPath: './foo.json',
    transformer: (text) => {
      const json = JSON.parse(text)
      json['foo'] = 'custom transformer'
      return JSON.stringify(json)
    },
  })

  // 1. Copy Folder
  await smith({
    srcPath: './styles/img',
    distPath: './foo',
  })

  // 2. Copy file into copied folder
  await smith({
    tag: 'inline',
    code: JSON.stringify({ foo: 'inline code' }),
    distPath: './foo/inlinefoo.json',
  })

  // await smith({
  //   tag: 'onDist',
  //   code: JSON.stringify({ foo: 'onDist' }),
  //   onDist: (code) => { console.log('onDist', code) }
  // })

  await smith({
    tag: 'rem_img',
    srcPath: './styles/remote_img',
    distPath: './remote_img',
  })

  await smith({
    srcPath: './styles/img2/direct.jpg',
    distPath: './img2/direct.jpg',
  })

  await smith.scss({
    tag: 'widget',
    srcPath: './styles/widget.scss',
    distPath: './widget.css',
  })

  await smith.js({
    tag: 'widget',
    srcPath: './widget.js',
    distPath: './widget.js',
  })

  await smith.ts({
    srcPath: './ts/Cat.ts',
    distPath: './ts-cat.js',
  })

  await smith.bundle({
    tag: 'TS',
    srcPath: './ts/App.tsx',
    distPath: './ts-bundle.js',
    assets: {
      'scss': './styles.css',
      '(woff|woff2|otf)': ({ name }) => `./fonts/${name}`,
      '(jpg|jpeg|png|svg)': ({ name }) => `./img/${name}`,
    },
    define: {
      'process.env.__b': `'pass'`,
    },
  })

  // dist ssr (test writing to dist)
  await smith.reactSSR({
    srcPath: './ssr/SSRPage.jsx',
    distPath: './ssr/index.html',
    assets: {
      'scss': './ssr/styles.css',
      '(woff|woff2|otf)': ({ name }) => `./ssr/fonts/${name}`,
      '(jpg|jpeg|png|svg)': ({ name }) => `./ssr/img/${name}`,
    },
    define: {
      'process.env.__b': `'pass'`,
    },
    initialState: {
      label: 'foo2',
    },
  })

  // ssr without writing to dist, just fileMap
  async function doSSR() {
    const fileMap = await smith.reactSSR({
      srcPath: './ssr/SSRPage2.jsx',
      assets: {
        'scss': './ssr/styles2.css',
        '(woff|woff2|otf)': ({ name }) => `./fonts/${name}`,
        '(jpg|jpeg|png|svg)': ({ name }) => `./img/${name}`,
      },
      define: {
        'process.env.__b': `'pass'`,
      },
      initialState: {
        label: 'foo2',
      },
    })

    // console.log('fileMap', fileMap)

    const ejsCode = await smith.ejsify({
      srcPath: './ssr/SSRIndex.ejs',
      locals: {
        css: fileMap['./styles.css'],
        body: fileMap['./bundle.html'],
      },
    })

    // console.log(ejsCode)
    return ejsCode
  }

  if(isDev) {
    const { app } = await smith.serve({ port: 8080 })
    app.use('/mock', require('express').static(PATH.join(__dirname, 'mock')))

    app.get('/ssr', async (req, res) => {
      res.send(await doSSR())
    })
  }
})()
