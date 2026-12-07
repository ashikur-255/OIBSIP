import { env } from './env';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Forno & Slice — Pizza Delivery API',
    version: '1.0.0',
    description:
      'REST & Socket.IO backend for Forno & Slice artisanal wood-fired pizza delivery, 5-step custom pizza builder, payment verification, and kitchen inventory control.\n\n' +
      '**Demo Credentials:**\n' +
      '- **Customer:** `elena@fornoslice.com` / `Password123!`\n' +
      '- **Admin:** `admin@fornoslice.com` / `AdminPassword123!`',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}/api/v1`,
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Health', description: 'Service availability and diagnostics' },
    { name: 'Customer Auth', description: 'Customer registration, login, verification & profile' },
    { name: 'Admin Auth', description: 'Kitchen admin authentication & profile' },
    { name: 'Pizzas', description: 'Signature pizza catalog and custom builder ingredients' },
    { name: 'Payments', description: 'Payment intent creation & signature verification' },
    { name: 'Orders', description: 'Order placement, tracking, and kitchen queue transitions' },
    { name: 'Inventory', description: 'Ingredient stock levels and low-stock threshold alerts' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the JWT token returned by `/auth/login` or `/admin/auth/login`.',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Authentication token is missing.' },
          statusCode: { type: 'integer', example: 401 },
          errors: {
            type: 'object',
            additionalProperties: { type: 'array', items: { type: 'string' } },
          },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'elena@fornoslice.com' },
          password: { type: 'string', example: 'Password123!' },
        },
      },
      AdminLoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@fornoslice.com' },
          password: { type: 'string', example: 'AdminPassword123!' },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'phone', 'password'],
        properties: {
          name: { type: 'string', example: 'Elena Rostova' },
          email: { type: 'string', format: 'email', example: 'newuser@fornoslice.com' },
          phone: { type: 'string', example: '+1 (555) 234-8910' },
          password: { type: 'string', minLength: 8, example: 'Password123!' },
        },
      },
      PizzaFormRequest: {
        type: 'object',
        required: ['name', 'description', 'category', 'basePrice', 'isVegetarian', 'isSpicy', 'defaultIngredients'],
        properties: {
          name: { type: 'string', example: 'Quattro Formaggi Bianca' },
          description: { type: 'string', example: 'Fior di latte, gorgonzola, fontina, parmigiano.' },
          category: { type: 'string', enum: ['CLASSIC', 'GOURMET', 'SPICY', 'VEGGIE', 'MEAT_LOVERS'] },
          basePrice: { type: 'number', example: 18.5 },
          isVegetarian: { type: 'boolean', example: true },
          isSpicy: { type: 'boolean', example: false },
          isAvailable: { type: 'boolean', example: true },
          prepTimeMinutes: { type: 'integer', example: 18 },
          calories: { type: 'integer', example: 880 },
          tags: { type: 'array', items: { type: 'string' }, example: ['White Pie', 'Cheese'] },
          defaultIngredients: {
            type: 'object',
            properties: {
              base: { type: 'string', example: 'Neapolitan Sourdough' },
              sauce: { type: 'string', example: 'Roasted Garlic Cream' },
              cheese: { type: 'string', example: 'Fior di Latte Mozzarella' },
              toppings: { type: 'array', items: { type: 'string' }, example: ['Fresh Basil'] },
            },
          },
          artworkKey: { type: 'string', example: 'margherita' },
          imageUrl: { type: 'string', example: 'https://example.com/pizza.jpg' },
        },
      },
      CreatePaymentRequest: {
        type: 'object',
        required: ['amount', 'method'],
        properties: {
          amount: { type: 'number', example: 29.99 },
          currency: { type: 'string', example: 'USD' },
          method: {
            type: 'string',
            enum: ['RAZORPAY_UPI', 'CARD', 'NET_BANKING', 'CASH_ON_DELIVERY'],
            example: 'RAZORPAY_UPI',
          },
        },
      },
      VerifyPaymentRequest: {
        type: 'object',
        required: ['paymentId', 'gatewayOrderId', 'gatewayPaymentId', 'gatewaySignature'],
        properties: {
          paymentId: { type: 'string' },
          gatewayOrderId: { type: 'string' },
          gatewayPaymentId: { type: 'string', example: 'gw_pay_demo123' },
          gatewaySignature: { type: 'string', example: 'sig_demo123' },
          simulateFailure: { type: 'boolean', example: false },
        },
      },
      CreateOrderRequest: {
        type: 'object',
        required: ['items', 'deliveryAddress', 'paymentId'],
        properties: {
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', example: 'item-1' },
                type: { type: 'string', enum: ['SIGNATURE', 'CUSTOM'] },
                pizzaId: { type: 'string' },
                name: { type: 'string', example: 'Classic Margherita DOP' },
                size: { type: 'string', enum: ['SMALL', 'MEDIUM', 'LARGE'] },
                unitPrice: { type: 'number', example: 14.5 },
                quantity: { type: 'integer', example: 1 },
              },
            },
          },
          deliveryAddress: {
            type: 'object',
            properties: {
              fullName: { type: 'string', example: 'Elena Rostova' },
              phone: { type: 'string', example: '+1 (555) 234-8910' },
              street: { type: 'string', example: '742 Evergreen Terrace' },
              apartment: { type: 'string', example: 'Apt 4B' },
              city: { type: 'string', example: 'Brooklyn' },
              state: { type: 'string', example: 'NY' },
              zipCode: { type: 'string', example: '11201' },
              deliveryInstructions: { type: 'string', example: 'Ring bell #4B' },
            },
          },
          promoCode: { type: 'string', example: 'SLICE20' },
          paymentId: { type: 'string' },
        },
      },
      UpdateOrderStatusRequest: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['ORDER_RECEIVED', 'IN_KITCHEN', 'SENT_TO_DELIVERY', 'DELIVERED', 'CANCELLED'],
            example: 'IN_KITCHEN',
          },
          note: { type: 'string', example: 'Fired in stone oven #2' },
        },
      },
      CreateInventoryRequest: {
        type: 'object',
        required: ['name', 'category', 'stock', 'retailPrice'],
        properties: {
          name: { type: 'string', example: 'Sun-Dried Tomatoes' },
          category: { type: 'string', enum: ['BASE', 'SAUCE', 'CHEESE', 'VEGGIE', 'MEAT'] },
          stock: { type: 'integer', example: 40 },
          unit: { type: 'string', example: 'portions' },
          threshold: { type: 'integer', example: 20 },
          unitCost: { type: 'number', example: 0.75 },
          retailPrice: { type: 'number', example: 1.75 },
          calories: { type: 'integer', example: 35 },
          isVegetarian: { type: 'boolean', example: true },
          colorHex: { type: 'string', example: '#DC2626' },
          description: { type: 'string', example: 'Tangy marinated Mediterranean tomatoes.' },
        },
      },
      UpdateInventoryRequest: {
        type: 'object',
        properties: {
          stock: { type: 'integer', example: 50 },
          threshold: { type: 'integer', example: 20 },
          retailPrice: { type: 'number', example: 2.25 },
          delta: { type: 'integer', example: 25 },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'API health check',
        responses: {
          '200': { description: 'API is up and running' },
        },
      },
    },

    // ---- Customer Auth ----
    '/auth/register': {
      post: {
        tags: ['Customer Auth'],
        summary: 'Register a new customer account',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          '201': { description: 'Customer registered and verification email dispatched' },
          '409': { description: 'Email already exists' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Customer Auth'],
        summary: 'Customer sign in (returns JWT)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          '200': { description: 'Authenticated customer user & JWT token' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/google': {
      post: {
        tags: ['Customer Auth'],
        summary: 'Customer sign in with Google',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  credential: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  name: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Authenticated customer user & JWT token' } },
      },
    },
    '/auth/verify-email/{token}': {
      get: {
        tags: ['Customer Auth'],
        summary: 'Verify customer email address',
        parameters: [
          { name: 'token', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Email verified' },
          '400': { description: 'Invalid or expired token' },
        },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Customer Auth'],
        summary: 'Request password reset link',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', format: 'email' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Reset email dispatched if registered' } },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Customer Auth'],
        summary: 'Reset password with token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token', 'password'],
                properties: {
                  token: { type: 'string' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Password updated' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Customer Auth'],
        summary: 'Get authenticated customer profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Customer profile' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/auth/profile': {
      patch: {
        tags: ['Customer Auth'],
        summary: 'Update customer name or phone',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Profile updated' } },
      },
    },

    // ---- Admin Auth ----
    '/admin/auth/login': {
      post: {
        tags: ['Admin Auth'],
        summary: 'Kitchen admin sign in (returns Admin JWT)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminLoginRequest' } } },
        },
        responses: {
          '200': { description: 'Authenticated admin & JWT token' },
          '401': { description: 'Invalid admin credentials' },
        },
      },
    },
    '/admin/auth/me': {
      get: {
        tags: ['Admin Auth'],
        summary: 'Get authenticated admin profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Admin profile' } },
      },
    },

    // ---- Pizzas ----
    '/pizzas': {
      get: {
        tags: ['Pizzas'],
        summary: 'List signature pizzas',
        parameters: [
          {
            name: 'category',
            in: 'query',
            schema: { type: 'string', enum: ['CLASSIC', 'GOURMET', 'SPICY', 'VEGGIE', 'MEAT_LOVERS'] },
          },
          { name: 'availableOnly', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: { '200': { description: 'Array of signature pizzas' } },
      },
      post: {
        tags: ['Pizzas'],
        summary: 'Create a new signature pizza (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PizzaFormRequest' } } },
        },
        responses: { '201': { description: 'Pizza created' } },
      },
    },
    '/pizzas/ingredients': {
      get: {
        tags: ['Pizzas'],
        summary: 'List custom pizza builder ingredients with live stock',
        parameters: [
          {
            name: 'category',
            in: 'query',
            schema: { type: 'string', enum: ['BASE', 'SAUCE', 'CHEESE', 'VEGGIE', 'MEAT'] },
          },
        ],
        responses: { '200': { description: 'Array of builder ingredients' } },
      },
    },
    '/pizzas/{id}': {
      get: {
        tags: ['Pizzas'],
        summary: 'Get signature pizza by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Pizza object' }, '404': { description: 'Not found' } },
      },
      patch: {
        tags: ['Pizzas'],
        summary: 'Update signature pizza (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PizzaFormRequest' } } },
        },
        responses: { '200': { description: 'Pizza updated' } },
      },
      delete: {
        tags: ['Pizzas'],
        summary: 'Delete signature pizza (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Pizza deleted' } },
      },
    },

    // ---- Payments ----
    '/payments/create-order': {
      post: {
        tags: ['Payments'],
        summary: 'Create payment intent for checkout',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreatePaymentRequest' } } },
        },
        responses: { '201': { description: 'Payment intent created' } },
      },
    },
    '/payments/verify': {
      post: {
        tags: ['Payments'],
        summary: 'Verify payment signature and capture funds',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VerifyPaymentRequest' } } },
        },
        responses: { '200': { description: 'Payment captured' }, '402': { description: 'Declined' } },
      },
    },
    '/payments/my-payments': {
      get: {
        tags: ['Payments'],
        summary: 'Get authenticated user payment history',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'List of user payments' } },
      },
    },

    // ---- Orders ----
    '/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Place an order & deduct ingredient stock',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateOrderRequest' } } },
        },
        responses: { '201': { description: 'Order created & Socket.IO events emitted' } },
      },
      get: {
        tags: ['Orders'],
        summary: 'List all customer orders (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['ORDER_RECEIVED', 'IN_KITCHEN', 'SENT_TO_DELIVERY', 'DELIVERED', 'CANCELLED'],
            },
          },
        ],
        responses: { '200': { description: 'Array of orders' } },
      },
    },
    '/orders/my-orders': {
      get: {
        tags: ['Orders'],
        summary: 'List orders placed by current customer',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Customer orders' } },
      },
    },
    '/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Get single order details',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Order object' }, '404': { description: 'Not found' } },
      },
    },
    '/orders/{id}/cancel': {
      post: {
        tags: ['Orders'],
        summary: 'Cancel an order before it is sent to delivery (User or Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Order cancelled & stock restored' },
          '400': { description: 'Cannot cancel after Sent to Delivery' },
        },
      },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Update order kitchen/delivery status (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateOrderStatusRequest' } } },
        },
        responses: { '200': { description: 'Status updated & broadcasted over Socket.IO' } },
      },
    },

    // ---- Inventory ----
    '/inventory': {
      get: {
        tags: ['Inventory'],
        summary: 'Get full ingredient inventory & low-stock alerts (Admin)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Inventory items & active alerts' } },
      },
      post: {
        tags: ['Inventory'],
        summary: 'Create new kitchen ingredient (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateInventoryRequest' } } },
        },
        responses: { '201': { description: 'Ingredient created' } },
      },
    },
    '/inventory/{id}': {
      patch: {
        tags: ['Inventory'],
        summary: 'Adjust stock, threshold, or retail price (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateInventoryRequest' } } },
        },
        responses: { '200': { description: 'Inventory item updated' } },
      },
    },
  },
};
