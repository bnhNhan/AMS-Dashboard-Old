import { gql } from 'graphql-request'

export const GETSIDERBAR_QUERY = gql`
  query GetSideBar($adminId: ID!) {
    getSideBar(adminId: $adminId) {
      message
      code
      data {
        kind
        segment
        icon
        _id
        level
        action {
          color
          label
          size
        }
        title {
          en
          vn
        }
        children {
          # cấp 0
          _id
          segment
          level
          title {
            en
            vn
          }
          icon
          children {
            # cấp 1
            _id
            segment
            level
            title {
              en
              vn
            }
            icon
            children {
              # cấp 2
              _id
              segment
              level
              title {
                en
                vn
              }
              icon
              children {
                # cấp 3
                _id
                segment
                level
                title {
                  en
                  vn
                }
                icon
                children {
                  #cấp 4
                  _id
                  segment
                  level
                  title {
                    en
                    vn
                  }
                  icon
                  children {
                    # cấp 5
                    _id
                    segment
                    level
                    title {
                      en
                      vn
                    }
                    icon
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`
