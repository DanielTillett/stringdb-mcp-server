import axios from 'axios';

axios.defaults.adapter = async config => {
  if (config.params.identifiers === 'mismatch') return { config, data: 'queryIndex\tstringId\tpreferredName\n0\tunverified\tone\n1\t10090.example\ttwo' };
  const { url, params } = config;
  if (params.identifiers === 'bad') return { data: '<html>maintenance</html>' };
  if (url.endsWith('/homology_best') && params.species_b === '11\r12') {
    return { data: 'ncbiTaxonId_B\tstringId_B\tbitscore\n11\ty\t6' };
  }
  if (params.identifiers !== 'a\rb') throw new Error('Wrong separator');
  if (url.endsWith('/enrichment')) return { data: 'category\tterm\tp_value\tfdr\r\ncat\tterm\t0.02\t0.04\r\n' };
  if (url.endsWith('/get_string_ids')) return { data: 'queryIndex\tstringId\tpreferredName\tannotation\n0\tx\tA\t' };
  if (params.add_nodes !== 0 && (params.add_nodes !== 1 || params.network_type !== 'physical' || params.required_score !== 0)) throw new Error('Wrong network options');
  return { data: 'stringId_A\tstringId_B\tpreferredName_A\tpreferredName_B\tscore\nx\ty\tA\tB\t0.8' };
};
