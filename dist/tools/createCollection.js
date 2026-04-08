import { gql } from "graphql-request";
import { z } from "zod";
import { checkUserErrors, handleToolError } from "../lib/toolUtils.js";
// Input schema for creating a collection
const CreateCollectionInputSchema = z.object({
    title: z.string().min(1).describe("The title of the collection."),
    descriptionHtml: z.string().optional().describe("The description of the collection in HTML format."),
    handle: z.string().optional().describe("URL slug. Auto-generated from title if omitted."),
    image: z.object({
        src: z.string().optional().describe("The URL of the image."),
        id: z.string().optional().describe("The ID of the image."),
        altText: z.string().optional().describe("The alternative text for the image.")
    }).optional().describe("The image associated with the collection."),
    ruleSet: z.object({
        appliedDisjunctively: z.boolean().default(false).describe("Whether products must match any or all of the rules."),
        rules: z.array(z.object({
            column: z.string().describe("The attribute to which the rule is applied (e.g. 'TAG', 'TITLE', 'TYPE')."),
            relation: z.string().describe("The relationship between the column and the condition (e.g. 'EQUALS', 'CONTAINS', 'GREATER_THAN')."),
            condition: z.string().describe("The value that the column is compared to.")
        })).describe("The rules for an automated collection.")
    }).optional().describe("Rules for automated collections. If provided, the collection becomes smart."),
    products: z.array(z.string()).optional().describe("Initial list of product GIDs. Only valid for manual collections (no ruleSet)."),
    sortOrder: z.string().optional().describe("How products are sorted (e.g. 'ALPHA_ASC', 'BEST_SELLING', 'MANUAL')."),
    seo: z.object({
        title: z.string().optional(),
        description: z.string().optional()
    }).optional().describe("SEO title and description for search engines."),
});
let shopifyClient;
const createCollection = {
    name: "create-collection",
    description: "Create a new manual or automated collection. Provide ruleSet for automated collections, or products for manual ones.",
    schema: CreateCollectionInputSchema,
    initialize(client) {
        shopifyClient = client;
    },
    execute: async (input) => {
        try {
            // Strip auto-added fields not in CollectionInput
            const { publication: _pub, ...mutationInput } = input;
            const query = gql `
        #graphql
        mutation collectionCreate($input: CollectionInput!) {
          collectionCreate(input: $input) {
            collection {
              id
              title
              handle
              descriptionHtml
              sortOrder

              ruleSet {
                appliedDisjunctively
                rules {
                  column
                  relation
                  condition
                }
              }
            }
            userErrors {
              field
              message
            }
          }
        }
      `;
            const data = (await shopifyClient.request(query, { input: mutationInput }));
            checkUserErrors(data.collectionCreate.userErrors, "create collection");
            const collection = data.collectionCreate.collection;
            // Auto-publish new collections to the Online Store publication so they are customer-visible.
            const publicationsQuery = gql `
        #graphql
        query onlineStorePublications($first: Int!) {
          publications(first: $first) {
            nodes {
              id
              name
              autoPublish
            }
          }
        }
      `;
            // Try to auto-publish to Online Store if possible.
            // If the token lacks read_publications scope, skip auto-publish gracefully.
            let autoPublishResult = null;
            try {
                const publicationsData = (await shopifyClient.request(publicationsQuery, { first: 20 }));
                // If the query itself returned GraphQL errors, treat as scope missing.
                if (publicationsData?.errors?.length) {
                    console.warn("Publications query failed (scope?):", JSON.stringify(publicationsData.errors));
                    autoPublishResult = { autoPublishedToOnlineStore: false, reason: "read_publications scope missing." };
                }
                else {
                    const onlineStorePublication = publicationsData.publications.nodes.find((p) => p.name.toLowerCase().includes("online store"));
                    if (onlineStorePublication) {
                        const publishMutation = gql `
            #graphql
            mutation publishCollection($id: ID!, $input: [PublicationInput!]!) {
              publishablePublish(id: $id, input: $input) {
                publishable {
                  availablePublicationsCount { count }
                  resourcePublicationsCount { count }
                }
                userErrors { field message }
              }
            }
          `;
                        const publishData = (await shopifyClient.request(publishMutation, {
                            id: collection.id,
                            input: [{ publicationId: onlineStorePublication.id }],
                        }));
                        checkUserErrors(publishData.publishablePublish.userErrors, "publish collection to Online Store");
                        autoPublishResult = {
                            autoPublishedToOnlineStore: true,
                            onlineStorePublicationId: onlineStorePublication.id,
                            onlineStorePublicationName: onlineStorePublication.name,
                            availablePublicationsCount: publishData.publishablePublish.publishable?.availablePublicationsCount?.count ?? null,
                            resourcePublicationsCount: publishData.publishablePublish.publishable?.resourcePublicationsCount?.count ?? null,
                        };
                    }
                    else {
                        autoPublishResult = { autoPublishedToOnlineStore: false, reason: "Online Store publication not found in token scope." };
                    }
                }
            }
            catch (pubErr) {
                // If publication query/publish fails due to scope, log and continue — collection is still created.
                console.warn("Auto-publish skipped (token may lack scope):", pubErr?.message);
                autoPublishResult = { autoPublishedToOnlineStore: false, reason: `Publication step failed: ${pubErr?.message}` };
            }
            return {
                collection: {
                    ...collection,
                    publication: autoPublishResult,
                }
            };
        }
        catch (error) {
            handleToolError("create collection", error);
        }
    },
};
export { createCollection };
