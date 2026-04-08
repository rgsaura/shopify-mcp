# Shopify MCP Server

MCP Server for Shopify API, enabling interaction with store data through GraphQL API.

## Features

- **Product Management**: Full CRUD for products, variants, and options
- **Customer Management**: Full CRUD, merge, and address management
- **Order Management**: Smart lookup, cancel, close/open, mark as paid, fulfillment, refunds
- **Metafield Management**: Get, set, and delete metafields on any resource
- **Inventory Management**: Set absolute inventory quantities at locations
- **Tag Management**: Add/remove tags on any taggable resource
- **Pagination & Sorting**: Cursor-based pagination and sort keys
- **Advanced Filtering**: Pass-through Shopify query syntax

## Prerequisites

1. Node.js >= 18.0.0
2. A Shopify store with a custom app

## Installation

```bash
# Clone the repository
git clone https://github.com/rgsaura/shopify-mcp.git
cd shopify-mcp

# Install dependencies
npm install

# Build the project
npm run build
```

## Configuration

### Authentication

#### Option 1: Client Credentials (Dev Dashboard apps, January 2026+)

```env
SHOPIFY_CLIENT_ID=your_client_id
SHOPIFY_CLIENT_SECRET=your_client_secret
MYSHOPIFY_DOMAIN=your-store.myshopify.com
```

#### Option 2: Static Access Token (legacy apps)

```env
SHOPIFY_ACCESS_TOKEN=shpat_xxxxx
MYSHOPIFY_DOMAIN=your-store.myshopify.com
```

## Usage

### Claude Desktop

**Client Credentials:**
```json
{
  "mcpServers": {
    "shopify": {
      "command": "npx",
      "args": [
        "shopify-mcp",
        "--clientId",
        "<YOUR_CLIENT_ID>",
        "--clientSecret",
        "<YOUR_CLIENT_SECRET>",
        "--domain",
        "<YOUR_SHOP>.myshopify.com"
      ]
    }
  }
}
```

**Static Access Token:**
```json
{
  "mcpServers": {
    "shopify": {
      "command": "npx",
      "args": [
        "shopify-mcp",
        "--accessToken",
        "<YOUR_ACCESS_TOKEN>",
        "--domain",
        "<YOUR_SHOP>.myshopify.com"
      ]
    }
  }
}
```

### Command Line

```bash
# Using environment variables
npx shopify-mcp

# Using command line arguments
shopify-mcp --clientId=<ID> --clientSecret=<SECRET> --domain=<SHOP>.myshopify.com
```

## Available Tools (31+)

### Product Management
- `get-products` - List products with search, pagination, sorting
- `get-product-by-id` - Get product by ID
- `create-product` - Create new product
- `update-product` - Update product
- `delete-product` - Delete product
- `manage-product-options` - Create/update/delete options
- `manage-product-variants` - Create/update variants
- `delete-product-variants` - Delete variants

### Customer Management
- `get-customers` - List customers
- `get-customer-by-id` - Get customer by ID
- `create-customer` - Create customer
- `update-customer` - Update customer
- `delete-customer` - Delete customer
- `customer-merge` - Merge customers
- `manage-customer-address` - Manage addresses

### Order Management
- `get-orders` - List orders
- `get-order-by-id` - Get order by ID
- `update-order` - Update order
- `get-customer-orders` - Get customer's orders
- `order-cancel` - Cancel order
- `order-close-open` - Close/reopen order
- `order-mark-as-paid` - Mark as paid
- `create-fulfillment` - Create fulfillment
- `refund-create` - Create refund
- `create-draft-order` - Create draft order
- `complete-draft-order` - Complete draft order

### Other
- `get-metafields` / `set-metafields` / `delete-metafields`
- `inventory-set-quantities`
- `manage-tags`

## License

MIT
