import { Head } from '@inertiajs/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function Welcome() {
  return (
    <>
      <Head title="Setup Berhasil" />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center">
              <span className="text-white text-2xl font-bold">SIA</span>
            </div>
            <CardTitle className="text-2xl">Setup Berhasil!</CardTitle>
            <p className="text-muted-foreground text-sm">
              SMKS Islam YPI 2 Way Jepara
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2 justify-center">
              <Badge variant="info">Laravel 12</Badge>
              <Badge variant="info">React 18 + TS</Badge>
              <Badge variant="info">Inertia.js</Badge>
              <Badge variant="success">Tailwind v4</Badge>
              <Badge variant="success">shadcn/ui</Badge>
            </div>
            <div className="pt-2">
              <Button className="w-full" onClick={() => window.location.href = '/login'}>
                Lanjut ke Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}