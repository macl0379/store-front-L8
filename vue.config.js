const { defineConfig } = require('@vue/cli-service')
const bodyParser = require('body-parser')

const PRODUCT_SERVICE_URL = (
    process.env.VUE_APP_PRODUCT_SERVICE_URL ||
    'http://localhost:3002'
).replace(/\/$/, '')

const ORDER_SERVICE_URL = (
    process.env.VUE_APP_ORDER_SERVICE_URL ||
    'http://localhost:3000'
).replace(/\/$/, '')

module.exports = defineConfig({
    transpileDependencies: true,

    devServer: {
        port: 8080,
        host: '0.0.0.0',
        client: false,
        webSocketServer: false,

        setupMiddlewares: (middlewares, devServer) => {

            if (!devServer) {
                throw new Error('webpack-dev-server is not defined')
            }

            devServer.app.use(bodyParser.json())

            // Health check
            devServer.app.get('/health', (_, res) => {
                const version = process.env.APP_VERSION || '0.1.0'

                res.send({
                    status: 'ok',
                    version: version
                })
            })

            // Retrieve products
            devServer.app.get('/api/products', async (_, res) => {
                try {
                    const response = await fetch(
                        `${PRODUCT_SERVICE_URL}/products`
                    )

                    res.status(response.status)
                        .send(await response.json())

                } catch (error) {
                    console.log(error)
                    res.sendStatus(502)
                }
            })

            // Retrieve categories
            devServer.app.get('/api/categories', async (_, res) => {
                try {
                    const response = await fetch(
                        `${PRODUCT_SERVICE_URL}/categories`
                    )

                    res.status(response.status)
                        .send(await response.json())

                } catch (error) {
                    console.log(error)
                    res.sendStatus(502)
                }
            })

            // Submit an order
            devServer.app.post('/api/checkout', async (req, res) => {
                try {
                    const response = await fetch(
                        `${ORDER_SERVICE_URL}/orders`, {
                            method: 'POST',
                            body: JSON.stringify(req.body),
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        }
                    )

                    // Preserve the backend status and response body
                    res.status(response.status)
                        .send(await response.json())

                } catch (error) {
                    console.log(error)
                    res.sendStatus(502)
                }
            })

            return middlewares
        }
    }
})