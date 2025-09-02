export interface ExtendedSEOData {
  title?: string
  description?: string
  keywords?: string
  author?: string
  robots?: string
  viewport?: string
  charset?: string
  language?: string
  canonical?: string

  // Open Graph tags
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogUrl?: string
  ogType?: string
  ogSiteName?: string

  // Twitter Card tags
  twitterCard?: string
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  twitterSite?: string
  twitterCreator?: string

  // Additional data
  structuredData?: any[]
  responseTime?: number
  finalUrl?: string
  statusCode?: number
}

export interface SEOIssue {
  type: "error" | "warning" | "success" | "info"
  category: "basic" | "social" | "technical" | "content" | "performance"
  message: string
  impact: "high" | "medium" | "low"
  recommendation?: string
}

export interface SEOAnalysis {
  overallScore: number
  categoryScores: {
    basic: number
    social: number
    technical: number
    content: number
  }
  issues: SEOIssue[]
  recommendations: string[]
}

export class SEOAnalyzer {
  private data: ExtendedSEOData

  constructor(data: ExtendedSEOData) {
    this.data = data
  }

  analyze(): SEOAnalysis {
    const issues: SEOIssue[] = []

    // Analyze different categories
    const basicIssues = this.analyzeBasicSEO()
    const socialIssues = this.analyzeSocialMedia()
    const technicalIssues = this.analyzeTechnical()
    const contentIssues = this.analyzeContent()

    issues.push(...basicIssues, ...socialIssues, ...technicalIssues, ...contentIssues)

    // Calculate category scores
    const categoryScores = {
      basic: this.calculateCategoryScore(basicIssues),
      social: this.calculateCategoryScore(socialIssues),
      technical: this.calculateCategoryScore(technicalIssues),
      content: this.calculateCategoryScore(contentIssues),
    }

    // Calculate overall score (weighted average)
    const overallScore = Math.round(
      categoryScores.basic * 0.4 +
        categoryScores.social * 0.2 +
        categoryScores.technical * 0.25 +
        categoryScores.content * 0.15,
    )

    const recommendations = this.generateRecommendations(issues)

    return {
      overallScore,
      categoryScores,
      issues,
      recommendations,
    }
  }

  private analyzeBasicSEO(): SEOIssue[] {
    const issues: SEOIssue[] = []

    // Title analysis
    if (!this.data.title) {
      issues.push({
        type: "error",
        category: "basic",
        message: "Missing title tag",
        impact: "high",
        recommendation: "Add a descriptive title tag that summarizes your page content",
      })
    } else {
      const titleLength = this.data.title.length
      if (titleLength < 30) {
        issues.push({
          type: "warning",
          category: "basic",
          message: `Title is too short (${titleLength} characters)`,
          impact: "medium",
          recommendation: "Expand your title to 30-60 characters for better search visibility",
        })
      } else if (titleLength > 60) {
        issues.push({
          type: "warning",
          category: "basic",
          message: `Title is too long (${titleLength} characters)`,
          impact: "medium",
          recommendation: "Shorten your title to 30-60 characters to prevent truncation",
        })
      } else {
        issues.push({
          type: "success",
          category: "basic",
          message: "Title length is optimal",
          impact: "low",
        })
      }

      // Check for duplicate words in title
      const words = this.data.title.toLowerCase().split(/\s+/)
      const duplicates = words.filter((word, index) => words.indexOf(word) !== index && word.length > 3)
      if (duplicates.length > 0) {
        issues.push({
          type: "warning",
          category: "basic",
          message: "Title contains duplicate words",
          impact: "low",
          recommendation: "Remove duplicate words to make your title more concise",
        })
      }
    }

    // Meta description analysis
    if (!this.data.description) {
      issues.push({
        type: "error",
        category: "basic",
        message: "Missing meta description",
        impact: "high",
        recommendation: "Add a compelling meta description to improve click-through rates",
      })
    } else {
      const descLength = this.data.description.length
      if (descLength < 120) {
        issues.push({
          type: "warning",
          category: "basic",
          message: `Meta description is too short (${descLength} characters)`,
          impact: "medium",
          recommendation: "Expand your description to 120-160 characters for better search snippets",
        })
      } else if (descLength > 160) {
        issues.push({
          type: "warning",
          category: "basic",
          message: `Meta description is too long (${descLength} characters)`,
          impact: "medium",
          recommendation: "Shorten your description to 120-160 characters to prevent truncation",
        })
      } else {
        issues.push({
          type: "success",
          category: "basic",
          message: "Meta description length is optimal",
          impact: "low",
        })
      }
    }

    // Robots analysis
    if (!this.data.robots) {
      issues.push({
        type: "info",
        category: "basic",
        message: "No robots meta tag found",
        impact: "low",
        recommendation: "Consider adding robots meta tag to control search engine crawling",
      })
    } else if (this.data.robots.includes("noindex")) {
      issues.push({
        type: "warning",
        category: "basic",
        message: "Page is set to noindex",
        impact: "high",
        recommendation: "Remove noindex if you want this page to appear in search results",
      })
    }

    return issues
  }

  private analyzeSocialMedia(): SEOIssue[] {
    const issues: SEOIssue[] = []

    // Open Graph analysis
    if (!this.data.ogTitle) {
      issues.push({
        type: "warning",
        category: "social",
        message: "Missing Open Graph title",
        impact: "medium",
        recommendation: "Add og:title for better social media sharing",
      })
    } else if (this.data.ogTitle === this.data.title) {
      issues.push({
        type: "info",
        category: "social",
        message: "Open Graph title matches page title",
        impact: "low",
      })
    }

    if (!this.data.ogDescription) {
      issues.push({
        type: "warning",
        category: "social",
        message: "Missing Open Graph description",
        impact: "medium",
        recommendation: "Add og:description for better social media previews",
      })
    }

    if (!this.data.ogImage) {
      issues.push({
        type: "warning",
        category: "social",
        message: "Missing Open Graph image",
        impact: "medium",
        recommendation: "Add og:image for visual social media previews",
      })
    } else {
      issues.push({
        type: "success",
        category: "social",
        message: "Open Graph image is present",
        impact: "low",
      })
    }

    // Twitter Card analysis
    if (!this.data.twitterCard) {
      issues.push({
        type: "info",
        category: "social",
        message: "No Twitter Card type specified",
        impact: "low",
        recommendation: "Add twitter:card meta tag for better Twitter sharing",
      })
    } else {
      issues.push({
        type: "success",
        category: "social",
        message: `Twitter Card type: ${this.data.twitterCard}`,
        impact: "low",
      })
    }

    return issues
  }

  private analyzeTechnical(): SEOIssue[] {
    const issues: SEOIssue[] = []

    // Canonical URL
    if (!this.data.canonical) {
      issues.push({
        type: "warning",
        category: "technical",
        message: "Missing canonical URL",
        impact: "medium",
        recommendation: "Add canonical URL to prevent duplicate content issues",
      })
    } else {
      issues.push({
        type: "success",
        category: "technical",
        message: "Canonical URL is present",
        impact: "low",
      })
    }

    // Viewport
    if (!this.data.viewport) {
      issues.push({
        type: "error",
        category: "technical",
        message: "Missing viewport meta tag",
        impact: "high",
        recommendation: "Add viewport meta tag for mobile responsiveness",
      })
    } else if (!this.data.viewport.includes("width=device-width")) {
      issues.push({
        type: "warning",
        category: "technical",
        message: "Viewport may not be mobile-optimized",
        impact: "medium",
        recommendation: "Ensure viewport includes width=device-width",
      })
    } else {
      issues.push({
        type: "success",
        category: "technical",
        message: "Viewport is properly configured",
        impact: "low",
      })
    }

    // Charset
    if (!this.data.charset) {
      issues.push({
        type: "warning",
        category: "technical",
        message: "Missing charset declaration",
        impact: "medium",
        recommendation: "Add charset meta tag (preferably UTF-8)",
      })
    } else if (this.data.charset.toLowerCase() !== "utf-8") {
      issues.push({
        type: "info",
        category: "technical",
        message: `Charset is ${this.data.charset}`,
        impact: "low",
        recommendation: "Consider using UTF-8 for better international support",
      })
    }

    // Language
    if (!this.data.language) {
      issues.push({
        type: "warning",
        category: "technical",
        message: "Missing language declaration",
        impact: "low",
        recommendation: "Add lang attribute to html tag for accessibility",
      })
    }

    // Structured data
    if (!this.data.structuredData || this.data.structuredData.length === 0) {
      issues.push({
        type: "info",
        category: "technical",
        message: "No structured data found",
        impact: "low",
        recommendation: "Consider adding JSON-LD structured data for rich snippets",
      })
    } else {
      issues.push({
        type: "success",
        category: "technical",
        message: `Found ${this.data.structuredData.length} structured data item(s)`,
        impact: "low",
      })
    }

    return issues
  }

  private analyzeContent(): SEOIssue[] {
    const issues: SEOIssue[] = []

    // Keywords analysis
    if (!this.data.keywords) {
      issues.push({
        type: "info",
        category: "content",
        message: "No meta keywords found",
        impact: "low",
        recommendation: "Meta keywords are not used by major search engines",
      })
    }

    // Title and description overlap
    if (this.data.title && this.data.description) {
      const titleWords = this.data.title.toLowerCase().split(/\s+/)
      const descWords = this.data.description.toLowerCase().split(/\s+/)
      const commonWords = titleWords.filter((word) => descWords.includes(word) && word.length > 3)

      if (commonWords.length === 0) {
        issues.push({
          type: "warning",
          category: "content",
          message: "Title and description share no common keywords",
          impact: "medium",
          recommendation: "Ensure title and description are topically related",
        })
      }
    }

    return issues
  }

  private calculateCategoryScore(issues: SEOIssue[]): number {
    let score = 100

    for (const issue of issues) {
      if (issue.type === "error") {
        score -= issue.impact === "high" ? 25 : issue.impact === "medium" ? 15 : 10
      } else if (issue.type === "warning") {
        score -= issue.impact === "high" ? 15 : issue.impact === "medium" ? 10 : 5
      }
    }

    return Math.max(0, score)
  }

  private generateRecommendations(issues: SEOIssue[]): string[] {
    const recommendations: string[] = []

    // Prioritize high-impact errors and warnings
    const highPriorityIssues = issues
      .filter(
        (issue) =>
          (issue.type === "error" || issue.type === "warning") && issue.impact === "high" && issue.recommendation,
      )
      .slice(0, 3)

    highPriorityIssues.forEach((issue) => {
      if (issue.recommendation) {
        recommendations.push(issue.recommendation)
      }
    })

    // Add general recommendations if we have fewer than 3
    if (recommendations.length < 3) {
      const generalRecs = [
        "Ensure your content is unique and valuable to users",
        "Optimize page loading speed for better user experience",
        "Use descriptive, keyword-rich URLs",
        "Add internal links to related content",
        "Optimize images with alt text and proper file names",
      ]

      const needed = 3 - recommendations.length
      recommendations.push(...generalRecs.slice(0, needed))
    }

    return recommendations
  }
}
