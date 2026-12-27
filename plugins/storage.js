/** Android gives saved data 6 MB by default. The Studio keeps your files there too, so give it room. */
const { withGradleProperties } = require('expo/config-plugins');
const KEY = 'AsyncStorage_db_size_in_MB';
module.exports = (config, mb = 64) => withGradleProperties(config, c => {
  c.modResults = c.modResults.filter(x => !(x.type === 'property' && x.key === KEY));
  c.modResults.push({ type: 'property', key: KEY, value: String(mb) });
  return c;
});
