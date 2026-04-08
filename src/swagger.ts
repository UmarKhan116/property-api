import swaggerJSDoc from "swagger-jsdoc";

export function buildOpenApiSpec() {
  return swaggerJSDoc({
    definition: {
      openapi: "3.0.0",
      info: {
        title: "Property NLP Search API",
        version: "1.0.0"
      },
      servers: [{ url: "http://localhost:3000" }],
      components: {
        schemas: {
          SearchRequest: {
            type: "object",
            additionalProperties: false,
            required: ["query"],
            properties: {
              query: { type: "string", example: "brownfield sites over 5 acres in the Midlands under £2m" }
            }
          },
          Criteria: {
            type: "object",
            additionalProperties: false,
            required: ["site_type", "min_area_sqft", "region", "min_price_gbp", "max_price_gbp"],
            properties: {
              site_type: {
                anyOf: [
                  { type: "string", enum: ["brownfield", "greenfield", "industrial", "residential"] },
                  { type: "null" }
                ]
              },
              min_area_sqft: { anyOf: [{ type: "integer", minimum: 1 }, { type: "null" }] },
              region: { anyOf: [{ type: "string" }, { type: "null" }] },
              min_price_gbp: { anyOf: [{ type: "integer", minimum: 1 }, { type: "null" }] },
              max_price_gbp: { anyOf: [{ type: "integer", minimum: 1 }, { type: "null" }] }
            }
          },
          Property: {
            type: "object",
            additionalProperties: false,
            required: ["id", "title", "site_type", "area_sqft", "region", "price_gbp"],
            properties: {
              id: { type: "string", format: "uuid" },
              title: { type: "string" },
              site_type: { type: "string" },
              area_sqft: { type: "integer" },
              region: { type: "string" },
              price_gbp: { type: "integer" }
            }
          },
          SearchResponse: {
            type: "object",
            additionalProperties: false,
            required: ["criteria", "warnings", "results", "meta"],
            properties: {
              criteria: { $ref: "#/components/schemas/Criteria" },
              warnings: { type: "array", items: { type: "string" } },
              results: { type: "array", items: { $ref: "#/components/schemas/Property" } },
              message: {
                type: "string",
                description: "Present only when no results are found.",
                example: "No results found for the extracted criteria."
              },
              meta: {
                type: "object",
                additionalProperties: false,
                required: ["took_ms"],
                properties: {
                  took_ms: { type: "integer", minimum: 0 }
                }
              }
            }
          },
          ExtractResponse: {
            type: "object",
            additionalProperties: false,
            required: ["criteria", "warnings"],
            properties: {
              criteria: { $ref: "#/components/schemas/Criteria" },
              warnings: { type: "array", items: { type: "string" } }
            }
          },
          ErrorResponse: {
            type: "object",
            additionalProperties: false,
            required: ["error"],
            properties: {
              error: {
                type: "object",
                additionalProperties: true,
                required: ["code", "message"],
                properties: {
                  code: { type: "string" },
                  message: { type: "string" }
                }
              }
            }
          }
        }
      },
      paths: {
        "/search": {
          post: {
            summary: "Search properties using extracted criteria",
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/SearchRequest" }
                }
              }
            },
            responses: {
              "200": {
                description: "Matching properties",
                content: {
                  "application/json": { schema: { $ref: "#/components/schemas/SearchResponse" } }
                }
              },
              "400": {
                description: "Invalid request or no usable criteria",
                content: {
                  "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } }
                }
              }
            }
          }
        }
      }
    },
    apis: []
  });
}

