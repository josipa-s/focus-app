export type Ambient = {
  id: string
  title: string
  categoryId: string
  thumbnail: string
  channel: {name: string, url: string}
  source:
    | { type: 'youtube'; videoId: string }
    | { type: 'file'; url: string }
}

export type Category = { id: string; name: string }

export type Todo = {
  id: string
  text: string
  done: boolean
  createdAt: string
}