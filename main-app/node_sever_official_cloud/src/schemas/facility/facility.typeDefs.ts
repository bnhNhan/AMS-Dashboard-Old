const facilityTypeDefs = `#graphql
    scalar JSON
    type Query {
        getOneFacilityByAdminId(adminId: ID!): FacilityResponse
    }
    type Facility {
        _id: ID
        rootId: ID
        adminId: ID
        createdAt: String
        updatedAt: String
        createdBy: ID
        updatedBy: ID
        name: String
        description: String
        language: JSON
        unit: JSON
        energy: JSON
        alert: JSON
    }
    type FacilityResponse {
        message: String!
        data: Facility
        code: Int
    }
`

export default facilityTypeDefs