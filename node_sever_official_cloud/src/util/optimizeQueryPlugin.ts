import { GraphQLRequestContext, BaseContext, ApolloServerPlugin } from '@apollo/server'
import { parse, print, DocumentNode } from 'graphql'
import { optimizeDocumentNode } from '@graphql-tools/optimize'

// Tối ưu hoá truy vấn
const optimizeQuery = (query: string): string => {
  try {
    const document: DocumentNode = parse(query)
    const optimizedDocument: DocumentNode = optimizeDocumentNode(document)
    return print(optimizedDocument)
  } catch (error: unknown) {
    console.error('Error optimizing query:', error)
    return query
  }
}
// Plugin tối ưu hóa truy vấn
const optimizeQueryPlugin: ApolloServerPlugin<BaseContext> = {
  async requestDidStart() {
    return {
      async didResolveSource(requestContext: GraphQLRequestContext<BaseContext>) {
        if (requestContext.request.query) {
          const originalQuery = requestContext.request.query
          const optimizedQuery = optimizeQuery(originalQuery)
          //console.log('Original Query:', originalQuery)
          //console.log('Optimized Query:', optimizedQuery)
          // Thay thế truy vấn gốc bằng truy vấn đã tối ưu hóa
          requestContext.request.query = optimizedQuery
        }
      }
    }
  }
}

export default optimizeQueryPlugin
