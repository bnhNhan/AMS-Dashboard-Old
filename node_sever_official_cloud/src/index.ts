import startServer from './services/'

startServer().catch((error) => {
  console.error('❌ Failed to start server:', error)
})
