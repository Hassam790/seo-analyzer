"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Download,
  TrendingUp,
  Target,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Share2,
} from "lucide-react"
import type { SEOAnalysis, ExtendedSEOData } from "@/lib/seo-analyzer"

interface FeedbackDashboardProps {
  analysis: SEOAnalysis
  seoData: ExtendedSEOData
  url: string
}

export function FeedbackDashboard({ analysis, seoData, url }: FeedbackDashboardProps) {
  const getScoreGrade = (score: number) => {
    if (score >= 90) return { grade: "A+", color: "text-green-600", bg: "bg-green-50" }
    if (score >= 80) return { grade: "A", color: "text-green-600", bg: "bg-green-50" }
    if (score >= 70) return { grade: "B", color: "text-blue-600", bg: "bg-blue-50" }
    if (score >= 60) return { grade: "C", color: "text-yellow-600", bg: "bg-yellow-50" }
    if (score >= 50) return { grade: "D", color: "text-orange-600", bg: "bg-orange-50" }
    return { grade: "F", color: "text-red-600", bg: "bg-red-50" }
  }

  const overallGrade = getScoreGrade(analysis.overallScore)

  const priorityIssues = analysis.issues
    .filter((issue) => issue.type === "error" || (issue.type === "warning" && issue.impact === "high"))
    .slice(0, 5)

  const successCount = analysis.issues.filter((issue) => issue.type === "success").length
  const errorCount = analysis.issues.filter((issue) => issue.type === "error").length
  const warningCount = analysis.issues.filter((issue) => issue.type === "warning").length

  const exportReport = () => {
    const reportData = {
      url,
      timestamp: new Date().toISOString(),
      overallScore: analysis.overallScore,
      categoryScores: analysis.categoryScores,
      issues: analysis.issues,
      recommendations: analysis.recommendations,
      seoData,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url_obj = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url_obj
    a.download = `seo-report-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url_obj)
  }

  const shareReport = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "SEO Analysis Report",
          text: `SEO Score: ${analysis.overallScore}/100 for ${url}`,
          url: window.location.href,
        })
      } catch (err) {
        console.log("Error sharing:", err)
      }
    } else {
      // Fallback: copy to clipboard
      const shareText = `SEO Analysis Report\nURL: ${url}\nOverall Score: ${analysis.overallScore}/100\nGenerated: ${new Date().toLocaleDateString()}`
      navigator.clipboard.writeText(shareText)
    }
  }

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Executive Summary
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={shareReport}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm" onClick={exportReport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Overall Grade */}
            <div className={`text-center p-4 rounded-lg ${overallGrade.bg}`}>
              <div className={`text-4xl font-bold ${overallGrade.color} mb-2`}>{overallGrade.grade}</div>
              <div className="text-sm text-muted-foreground">Overall Grade</div>
              <div className={`text-lg font-semibold ${overallGrade.color}`}>{analysis.overallScore}/100</div>
            </div>

            {/* Issue Summary */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Passed</span>
                </div>
                <Badge variant="secondary">{successCount}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">Warnings</span>
                </div>
                <Badge variant="secondary">{warningCount}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm">Errors</span>
                </div>
                <Badge variant="destructive">{errorCount}</Badge>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="space-y-3">
              <div>
                <div className="text-sm text-muted-foreground">Title Length</div>
                <div className="font-semibold">{seoData.title?.length || 0}/60 chars</div>
                <Progress value={Math.min(((seoData.title?.length || 0) / 60) * 100, 100)} className="h-1 mt-1" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Description Length</div>
                <div className="font-semibold">{seoData.description?.length || 0}/160 chars</div>
                <Progress
                  value={Math.min(((seoData.description?.length || 0) / 160) * 100, 100)}
                  className="h-1 mt-1"
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2">
              <div className="text-sm font-medium mb-3">Quick Actions</div>
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                <FileText className="w-4 h-4 mr-2" />
                View Full Report
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                <Target className="w-4 h-4 mr-2" />
                Priority Fixes
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                <Clock className="w-4 h-4 mr-2" />
                Schedule Recheck
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Priority Action Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Priority Action Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          {priorityIssues.length > 0 ? (
            <div className="space-y-4">
              {priorityIssues.map((issue, index) => (
                <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="flex items-center justify-center w-8 h-8 bg-destructive/10 text-destructive rounded-full text-sm font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {issue.type === "error" && <XCircle className="w-4 h-4 text-destructive" />}
                      {issue.type === "warning" && <AlertTriangle className="w-4 h-4 text-yellow-500" />}
                      <span className="font-medium">{issue.message}</span>
                      <Badge variant={issue.impact === "high" ? "destructive" : "secondary"} className="text-xs">
                        {issue.impact} impact
                      </Badge>
                    </div>
                    {issue.recommendation && <p className="text-sm text-muted-foreground">{issue.recommendation}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="font-medium text-lg mb-2">Great job!</h3>
              <p className="text-muted-foreground">No critical issues found. Your SEO is in good shape.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(analysis.categoryScores).map(([category, score]) => {
              const grade = getScoreGrade(score)
              const categoryIssues = analysis.issues.filter((issue) => issue.category === category)
              const categoryErrors = categoryIssues.filter((issue) => issue.type === "error").length
              const categoryWarnings = categoryIssues.filter((issue) => issue.type === "warning").length

              return (
                <div key={category}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg ${grade.bg} ${grade.color} flex items-center justify-center font-bold text-sm`}
                      >
                        {grade.grade}
                      </div>
                      <div>
                        <div className="font-medium capitalize">{category} SEO</div>
                        <div className="text-sm text-muted-foreground">
                          {categoryErrors > 0 && `${categoryErrors} errors`}
                          {categoryErrors > 0 && categoryWarnings > 0 && ", "}
                          {categoryWarnings > 0 && `${categoryWarnings} warnings`}
                          {categoryErrors === 0 && categoryWarnings === 0 && "All checks passed"}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${grade.color}`}>{score}</div>
                      <div className="text-xs text-muted-foreground">/ 100</div>
                    </div>
                  </div>
                  <Progress value={score} className="h-2" />
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Improvement Roadmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Improvement Roadmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 border rounded-lg bg-red-50">
              <div className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-sm font-bold">
                1
              </div>
              <div>
                <div className="font-medium text-red-900">Immediate (Fix Now)</div>
                <div className="text-sm text-red-700 mt-1">
                  Address critical errors that directly impact search rankings
                </div>
                <div className="text-xs text-red-600 mt-2">{errorCount} critical issues found</div>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 border rounded-lg bg-yellow-50">
              <div className="w-8 h-8 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center text-sm font-bold">
                2
              </div>
              <div>
                <div className="font-medium text-yellow-900">Short-term (This Week)</div>
                <div className="text-sm text-yellow-700 mt-1">Optimize meta tags and improve social media presence</div>
                <div className="text-xs text-yellow-600 mt-2">{warningCount} optimization opportunities</div>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 border rounded-lg bg-blue-50">
              <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                3
              </div>
              <div>
                <div className="font-medium text-blue-900">Long-term (This Month)</div>
                <div className="text-sm text-blue-700 mt-1">Implement structured data and advanced SEO features</div>
                <div className="text-xs text-blue-600 mt-2">Enhanced optimization strategies</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Report Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Analyzed URL</div>
              <div className="font-medium break-all">{url}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Report Generated</div>
              <div className="font-medium">{new Date().toLocaleDateString()}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Total Issues</div>
              <div className="font-medium">{analysis.issues.length}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Analysis Time</div>
              <div className="font-medium">
                {seoData.responseTime ? `${Date.now() - seoData.responseTime}ms` : "N/A"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
