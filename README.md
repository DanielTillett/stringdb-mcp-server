# Unofficial STRING MCP server

Look up protein associations, networks and enrichment summaries.

Keep the species and score threshold with each result. A functional association does not establish direct physical interaction.

## Connect a client

Use Node.js 26 or later. Run these commands in the repository directory.

```sh
npm ci
npm test
```

Replace `/absolute/path/to` with the directory that contains your checkout. Add this entry to your client’s Model Context Protocol (MCP) configuration. The client starts the server over standard input and output.

```json
{
  "mcpServers": {
    "stringdb": {
      "command": "node",
      "args": [
        "/absolute/path/to/stringdb-mcp-server/build/index.js"
      ]
    }
  }
}
```

## Try a request

Select `search_proteins` in your MCP client. Pass this JSON as the tool arguments.

```json
{
  "query": "HBA1",
  "species": "9606",
  "limit": 1
}
```

## Use with BioClaw

Set `STRINGDB_MCP_SERVER_PATH` in BioClaw’s `.env` to the absolute path of this checkout. Run `npm run test:proteins` from BioClaw to check the [whole suite](https://github.com/DanielTillett/bioclaw/blob/main/docs/servers.md). Prepare the other servers in the suite first.

## Operation reference

The server exposes 6 tools and 6 operations.

These tools take arguments directly. Use `tools/list` for the full schema. A dash means that the schema has no required fields.

| Tool | Required fields |
| --- | --- |
| `get_protein_interactions` | `protein_id` |
| `get_interaction_network` | `protein_ids` |
| `get_functional_enrichment` | `protein_ids` |
| `get_protein_annotations` | `protein_ids` |
| `find_homologs` | `protein_id` |
| `search_proteins` | `query` |

## Read a resource

If your client supports MCP resources, call `resources/templates/list` to see the available templates. Replace the fields in braces with your values and use `resources/read` to retrieve a record.

- `string://network/{protein_ids}`
- `string://interactions/{protein_id}`

## API integration

This server integrates with the **STRING Database API** (https://string-db.org/):

- **STRING REST API**: For protein interaction data, annotations, and homology information
- **Multi-species support**: Over 5000 organisms supported
- **Evidence types**: Neighborhood, fusion, cooccurrence, coexpression, experimental, database, textmining
- **Confidence scoring**: Interaction confidence scores from 0-1000

## Data quality and validation

- **Curated data**: STRING combines curated databases with computational predictions
- **Evidence integration**: Multiple evidence types combined using probabilistic framework
- **Regular updates**: Database updated regularly with new experimental data
- **Quality scores**: Each interaction has associated confidence scores

## Error handling

The server includes robust error handling for:

- Invalid protein identifiers
- Network connectivity issues
- API rate limiting
- Species validation
- Parameter validation
- Malformed requests

## Attribution

This project is developed by **Augmented Nature**
🌐 Website: [augmentednature.ai](https://augmentednature.ai)

**About STRING Database**: STRING is a database of known and predicted protein-protein interactions. The interactions include direct (physical) and indirect (functional) associations; they stem from computational prediction, from knowledge transfer between organisms, and from interactions aggregated from other (primary) databases.

## Citation
If you use this project in your research or publications, please cite it as follows:

```bibtex
@misc{stringdbmcp2025,
author = {Moudather Chelbi},
title = {STRING DB MCP Server},
year = {2025},
howpublished = {https://github.com/Augmented-Nature/STRING-db-MCP-Server},
note = {Accessed: 2025-06-29}
}
```
