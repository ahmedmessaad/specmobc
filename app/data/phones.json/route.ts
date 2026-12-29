import { packCatalog } from '@/lib/catalogRow'
import { getCatalog } from '@/lib/catalogServer'

export const dynamic = 'force-static'

export const GET = async () => Response.json(packCatalog(await getCatalog()))
