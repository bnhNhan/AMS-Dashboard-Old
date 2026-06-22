const data = [
  {
    index: null,
    children: [
      {
        index: 1,
        children: [{ index: 0 }]
      },
      {
        index: 0,
        children: [{ index: 0 }, { index: 1 }]
      }
    ]
  },
  {
    index: 1,
    children: [
      {
        index: 0,
        children: [{ index: 3, children: [{ index: 3 }, { index: 1 }, { index: 2 }] }, { index: 1 }, { index: 2 }]
      }
    ]
  }
]

function sortRecursive(items: any) {
  if (!Array.isArray(items)) return []

  items.sort((a, b) => {
    const indexA = a.index ?? Number.MAX_SAFE_INTEGER
    const indexB = b.index ?? Number.MAX_SAFE_INTEGER
    return indexA - indexB
  })
  console.log('items', items)

  for (const item of items) {
    if (Array.isArray(item.children)) {
      item.children = sortRecursive(item.children)
    }
  }
  return items
}

const sorted = sortRecursive(data)
//console.log(JSON.stringify(sorted, null, 2))
