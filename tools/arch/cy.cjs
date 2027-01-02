const hc = require('./hc.cjs')
module.exports = {
  id: 'cy',
  name: '澄遠大學會計學系',
  kind: 'WordPress 網站',
  words: hc.words,
  theme: {
    ...hc.theme,
    dark: '#0c5482',
    bar: '#6897fe',
    head: '#135187',
    key: '#b45f06',
    gold: '#6897fe',
    sys: '#184a74',
    sysbg: '#eaf1fd',
    tree: '#bcd2f2',
  },
  roles: [hc.admin('系上負責網站的老師，或維護網站的廠商。', '系所的藍色、強調色')],
}
