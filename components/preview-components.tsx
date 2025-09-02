import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Facebook, Twitter, Linkedin, MessageSquare, Eye } from "lucide-react"
import type { ExtendedSEOData } from "@/lib/seo-analyzer"

interface PreviewComponentsProps {
  seoData: ExtendedSEOData
  url: string
}

export function PreviewComponents({ seoData, url }: PreviewComponentsProps) {
  const hostname = url ? new URL(url).hostname : "example.com"
  const displayUrl = url || "https://example.com"

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Search & Social Previews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="google" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="google" className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                Google
              </TabsTrigger>
              <TabsTrigger value="facebook" className="flex items-center gap-2">
                <Facebook className="w-4 h-4" />
                Facebook
              </TabsTrigger>
              <TabsTrigger value="twitter" className="flex items-center gap-2">
                <Twitter className="w-4 h-4" />
                Twitter
              </TabsTrigger>
              <TabsTrigger value="linkedin" className="flex items-center gap-2">
                <Linkedin className="w-4 h-4" />
                LinkedIn
              </TabsTrigger>
              <TabsTrigger value="slack" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Slack
              </TabsTrigger>
            </TabsList>

            {/* Google Search Preview */}
            <TabsContent value="google" className="mt-6">
              <div className="border rounded-lg p-6 bg-white">
                <div className="max-w-2xl">
                  {/* Title */}
                  <div className="text-blue-600 text-xl hover:underline cursor-pointer mb-1 leading-tight">
                    {seoData.title || "Untitled Page"}
                  </div>

                  {/* URL */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="text-green-700 text-sm">{displayUrl}</div>
                    <div className="text-gray-500 text-xs">▼</div>
                  </div>

                  {/* Description */}
                  <div className="text-gray-600 text-sm leading-relaxed">
                    {seoData.description || "No description available for this page."}
                  </div>

                  {/* Additional info */}
                  <div className="mt-3 text-xs text-gray-500">
                    {seoData.title && `${seoData.title.length}/60 characters`}
                    {seoData.description && ` • ${seoData.description.length}/160 characters`}
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Facebook Preview */}
            <TabsContent value="facebook" className="mt-6">
              <div className="border rounded-lg overflow-hidden bg-white max-w-lg">
                {/* Image */}
                {seoData.ogImage ? (
                  <img
                    src={seoData.ogImage || "/placeholder.svg"}
                    alt="Facebook preview"
                    className="w-full h-64 object-cover"
                  />
                ) : (
                  <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-500 text-sm">No image available</span>
                  </div>
                )}

                {/* Content */}
                <div className="p-4">
                  <div className="text-gray-500 text-xs uppercase mb-2 tracking-wide">{hostname}</div>
                  <div className="font-semibold text-gray-900 mb-2 leading-tight">
                    {seoData.ogTitle || seoData.title || "Untitled"}
                  </div>
                  <div className="text-gray-600 text-sm leading-relaxed">
                    {seoData.ogDescription || seoData.description || "No description available"}
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Twitter Preview */}
            <TabsContent value="twitter" className="mt-6">
              <div className="border rounded-xl overflow-hidden bg-white max-w-lg">
                {/* Image */}
                {seoData.twitterImage || seoData.ogImage ? (
                  <img
                    src={seoData.twitterImage || seoData.ogImage}
                    alt="Twitter preview"
                    className="w-full h-64 object-cover"
                  />
                ) : (
                  <div className="w-full h-64 bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No image available</span>
                  </div>
                )}

                {/* Content */}
                <div className="p-4 border-t">
                  <div className="text-gray-500 text-sm mb-1">{hostname}</div>
                  <div className="font-medium text-gray-900 mb-1 leading-tight">
                    {seoData.twitterTitle || seoData.ogTitle || seoData.title || "Untitled"}
                  </div>
                  <div className="text-gray-600 text-sm leading-relaxed">
                    {seoData.twitterDescription || seoData.ogDescription || seoData.description || "No description"}
                  </div>
                </div>
              </div>

              {/* Twitter Card Type Info */}
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    Card Type: {seoData.twitterCard || "summary"}
                  </Badge>
                  {seoData.twitterSite && (
                    <Badge variant="outline" className="text-xs">
                      Site: {seoData.twitterSite}
                    </Badge>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* LinkedIn Preview */}
            <TabsContent value="linkedin" className="mt-6">
              <div className="border rounded-lg overflow-hidden bg-white max-w-lg">
                {/* Image */}
                {seoData.ogImage ? (
                  <img
                    src={seoData.ogImage || "/placeholder.svg"}
                    alt="LinkedIn preview"
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No image available</span>
                  </div>
                )}

                {/* Content */}
                <div className="p-4">
                  <div className="font-semibold text-gray-900 mb-2 leading-tight text-base">
                    {seoData.ogTitle || seoData.title || "Untitled"}
                  </div>
                  <div className="text-gray-600 text-sm mb-3 leading-relaxed">
                    {seoData.ogDescription || seoData.description || "No description available"}
                  </div>
                  <div className="flex items-center text-gray-500 text-xs">
                    <span>{hostname}</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Slack Preview */}
            <TabsContent value="slack" className="mt-6">
              <div className="border-l-4 border-blue-500 bg-gray-50 p-4 rounded-r-lg max-w-lg">
                <div className="flex gap-3">
                  {/* Favicon placeholder */}
                  <div className="w-4 h-4 bg-blue-500 rounded-sm flex-shrink-0 mt-1"></div>

                  <div className="flex-1">
                    <div className="font-medium text-blue-600 text-sm mb-1 hover:underline cursor-pointer">
                      {seoData.ogTitle || seoData.title || "Untitled"}
                    </div>
                    <div className="text-gray-600 text-sm mb-2 leading-relaxed">
                      {seoData.ogDescription || seoData.description || "No description available"}
                    </div>
                    <div className="text-gray-500 text-xs">{hostname}</div>
                  </div>

                  {/* Thumbnail */}
                  {seoData.ogImage && (
                    <div className="w-16 h-16 flex-shrink-0">
                      <img
                        src={seoData.ogImage || "/placeholder.svg"}
                        alt="Slack preview thumbnail"
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Mobile Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Mobile Search Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-sm mx-auto border rounded-2xl overflow-hidden bg-white shadow-lg">
            {/* Mobile browser header */}
            <div className="bg-gray-100 px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              </div>
              <div className="flex-1 bg-white rounded-full px-3 py-1 text-xs text-gray-600">{hostname}</div>
            </div>

            {/* Mobile search result */}
            <div className="p-4">
              <div className="text-blue-600 text-base font-medium mb-1 leading-tight">
                {seoData.title || "Untitled Page"}
              </div>
              <div className="text-green-600 text-sm mb-2">{displayUrl}</div>
              <div className="text-gray-600 text-sm leading-relaxed">
                {seoData.description || "No description available"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Preview Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="font-semibold text-lg">{seoData.title ? Math.min(seoData.title.length, 60) : 0}/60</div>
              <div className="text-muted-foreground">Title Length</div>
            </div>

            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="font-semibold text-lg">
                {seoData.description ? Math.min(seoData.description.length, 160) : 0}/160
              </div>
              <div className="text-muted-foreground">Description</div>
            </div>

            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="font-semibold text-lg">
                {[seoData.ogTitle, seoData.ogDescription, seoData.ogImage].filter(Boolean).length}/3
              </div>
              <div className="text-muted-foreground">Open Graph</div>
            </div>

            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="font-semibold text-lg">
                {[seoData.twitterCard, seoData.twitterTitle, seoData.twitterDescription].filter(Boolean).length}/3
              </div>
              <div className="text-muted-foreground">Twitter Cards</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
