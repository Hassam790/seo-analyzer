"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Globe, AlertCircle, CheckCircle, XCircle, Info, Lightbulb } from "lucide-react"
import { SEOAnalyzer as SEOAnalyzerLib, type ExtendedSEOData, type SEOAnalysis } from "@/lib/seo-analyzer"
import { PreviewComponents } from "@/components/preview-components"
import { FeedbackDashboard } from "@/components/feedback-dashboard"

export default function SEOAnalyzerPage() {
  const [url, setUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [seoData, setSeoData] = useState<ExtendedSEOData | null>(null)
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchSEOData = async () => {
    if (!url) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/analyze-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        throw new Error("Failed to analyze website")
      }

      const data = await response.json()
      setSeoData(data)

      const analyzer = new SEOAnalyzerLib(data)
      setAnalysis(analyzer.analyze())
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      // For demo, let's show sample data
      const sampleData: ExtendedSEOData = {
        title: "Example Website - Your Trusted Partner",
        description:
          "Discover amazing products and services on our website. We provide quality solutions for all your needs.",
        ogTitle: "Example Website - Your Trusted Partner",
        ogDescription: "Discover amazing products and services on our website.",
        ogImage: "/website-preview.png",
        canonical: url,
        robots: "index, follow",
        viewport: "width=device-width, initial-scale=1",
        charset: "utf-8",
        language: "en",
      }
      setSeoData(sampleData)
      const analyzer = new SEOAnalyzerLib(sampleData)
      setAnalysis(analyzer.analyze())
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default"
    if (score >= 60) return "secondary"
    return "destructive"
  }

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "error":
        return <XCircle className="w-4 h-4 text-destructive" />
      case "warning":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "info":
        return <Info className="w-4 h-4 text-blue-500" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <Search className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">SEO Meta Tag Analyzer</h1>
              <p className="text-muted-foreground">Analyze and optimize your website's SEO meta tags</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* URL Input Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Website Analysis
            </CardTitle>
            <CardDescription>
              Enter a website URL to analyze its SEO meta tags and get optimization recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                type="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="flex-1"
              />
              <Button onClick={fetchSEOData} disabled={isLoading || !url} className="px-8">
                {isLoading ? "Analyzing..." : "Analyze"}
              </Button>
            </div>
            {error && (
              <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-destructive text-sm">{error} (Showing demo data for preview)</p>
              </div>
            )}
          </CardContent>
        </Card>

        {seoData && analysis && (
          <div className="space-y-8">
            {/* Overall Score Dashboard */}
            <FeedbackDashboard analysis={analysis} seoData={seoData} url={url} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Detailed Analysis */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Detailed Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="all" className="w-full">
                      <TabsList className="grid w-full grid-cols-5">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="basic">Basic</TabsTrigger>
                        <TabsTrigger value="social">Social</TabsTrigger>
                        <TabsTrigger value="technical">Tech</TabsTrigger>
                        <TabsTrigger value="content">Content</TabsTrigger>
                      </TabsList>

                      <TabsContent value="all" className="space-y-4 mt-4">
                        {analysis.issues.map((issue, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 rounded-lg border">
                            {getIssueIcon(issue.type)}
                            <div className="flex-1">
                              <p className="text-sm font-medium">{issue.message}</p>
                              {issue.recommendation && (
                                <p className="text-xs text-muted-foreground mt-1">{issue.recommendation}</p>
                              )}
                              <div className="flex gap-2 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {issue.category}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {issue.impact} impact
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </TabsContent>

                      {["basic", "social", "technical", "content"].map((category) => (
                        <TabsContent key={category} value={category} className="space-y-4 mt-4">
                          {analysis.issues
                            .filter((issue) => issue.category === category)
                            .map((issue, index) => (
                              <div key={index} className="flex items-start gap-3 p-3 rounded-lg border">
                                {getIssueIcon(issue.type)}
                                <div className="flex-1">
                                  <p className="text-sm font-medium">{issue.message}</p>
                                  {issue.recommendation && (
                                    <p className="text-xs text-muted-foreground mt-1">{issue.recommendation}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                        </TabsContent>
                      ))}
                    </Tabs>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5" />
                      Top Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 bg-primary/10 text-primary rounded-full text-xs font-bold">
                            {index + 1}
                          </div>
                          <p className="text-sm">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Preview Section */}
              <div className="space-y-6">
                <PreviewComponents seoData={seoData} url={url} />

                {/* Technical Details */}
                <Card>
                  <CardHeader>
                    <CardTitle>Technical Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Charset:</span>
                        <span className="ml-2">{seoData.charset || "Not specified"}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Language:</span>
                        <span className="ml-2">{seoData.language || "Not specified"}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Viewport:</span>
                        <span className="ml-2">{seoData.viewport ? "✓" : "✗"}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Canonical:</span>
                        <span className="ml-2">{seoData.canonical ? "✓" : "✗"}</span>
                      </div>
                      {seoData.structuredData && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Structured Data:</span>
                          <span className="ml-2">{seoData.structuredData.length} item(s)</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
