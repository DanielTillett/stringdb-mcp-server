import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'test', version: '1' });
before(async () => {
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['--import', './fixtures/api.js', 'build/index.js'],
  }));
  const { tools } = await client.listTools();
  assert.deepEqual((await client.listResources()).resources, []);
  assert.ok(tools.some(tool => tool.name === 'get_protein_interactions'));
});
after(() => client.close());

async function call(method, args) {
  const result = await client.callTool({ name: method, arguments: args });
  const text = result.content[0].text;
  if (result.isError) throw new Error(text);
  return JSON.parse(text);
}

test('forwards separators, network type and a zero threshold', async () => {
  const net = await call('get_interaction_network', { protein_ids: ['a', 'b'], required_score: 0, add_nodes: 1, network_type: 'physical' });
  assert.equal(net.network_stats.total_nodes, 2);
  assert.equal(net.network_stats.average_degree, 1);
});

test('reads current FDR headers and rejects malformed tables', async () => {
  const result = await call('get_functional_enrichment', { protein_ids: ['a', 'b'] });
  assert.equal(result.significant_terms, 1);
  await assert.rejects(call('search_proteins', { query: 'bad' }), /header/);
  await assert.rejects(client.readResource({ uri: 'string://interactions/bad' }), /header/);
});

test('groups and filters by the returned target taxonomy column', async () => {
  const result = await call('find_homologs', { protein_id: 'a', target_species: ['11', '12'] });
  assert.deepEqual(Object.keys(result.homologs_by_species), ['11']);
});

test('decodes a comma-separated resource before sending identifiers', async () => {
  const result = await client.readResource({ uri: 'string://network/a%2Cb' });
  assert.equal(JSON.parse(result.contents[0].text).network_stats.total_nodes, 2);
});

test('rejects an invalid provider record', async () => {
  await assert.rejects(call('search_proteins', { query: 'mismatch', species: '9606' }), /different taxon/i);
});

test('keeps the total keys and documents that they count returned rows', async () => {
  const { tools } = await client.listTools();
  const cases = [
    ['get_protein_interactions', { protein_id: 'capped' }, 'total_interactions', 'interactions'],
    ['search_proteins', { query: 'capped' }, 'total_results', 'proteins'],
  ];
  for (const [name, args, key, rows] of cases) {
    for (const [limit, expected] of [[2, 2], [10, 5]]) {
      const result = await call(name, { ...args, limit });
      assert.equal(result[key], expected);
      assert.equal(result[rows].length, expected);
    }
    const { description } = tools.find(tool => tool.name === name);
    assert.match(description, new RegExp(key + ' counts the returned .*capped by limit'));
  }
});
