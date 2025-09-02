import { type NextRequest, NextResponse } from "next/server"

function normalizeUrl(url: string): string {
  try {
    // Add protocol if missing
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url
    }

    const urlObj = new URL(url)
    return urlObj.toString()
  } catch {
    throw new Error("Invalid URL format")
  }
}

class HTMLParser {
  private html: string

  constructor(html: string) {
    this.html = html
  }

  extractMetaTag(name: string, property?: string): string | null {
    try {
      // More robust regex patterns that handle various attribute orders and quotes
      const patterns = []

      if (name) {
        patterns.push(
          new RegExp(`<meta\\s+[^>]*name\\s*=\\s*["']${name}["'][^>]*content\\s*=\\s*["']([^"']*?)["']`, "i"),
          new RegExp(`<meta\\s+[^>]*content\\s*=\\s*["']([^"']*?)["'][^>]*name\\s*=\\s*["']${name}["']`, "i"),
        )
      }

      if (property) {
        patterns.push(
          new RegExp(`<meta\\s+[^>]*property\\s*=\\s*["']${property}["'][^>]*content\\s*=\\s*["']([^"']*?)["']`, "i"),
          new RegExp(`<meta\\s+[^>]*content\\s*=\\s*["']([^"']*?)["'][^>]*property\\s*=\\s*["']${property}["']`, "i"),
        )
      }

      for (const pattern of patterns) {
        const match = this.html.match(pattern)
        if (match?.[1]) {
          return this.decodeHtmlEntities(match[1].trim())
        }
      }

      return null
    } catch {
      return null
    }
  }

  extractTitle(): string | null {
    try {
      const match = this.html.match(/<title[^>]*>([^<]*)<\/title>/i)
      return match?.[1] ? this.decodeHtmlEntities(match[1].trim()) : null
    } catch {
      return null
    }
  }

  extractCanonical(): string | null {
    try {
      const match =
        this.html.match(/<link\s+[^>]*rel\s*=\s*["']canonical["'][^>]*href\s*=\s*["']([^"']*?)["']/i) ||
        this.html.match(/<link\s+[^>]*href\s*=\s*["']([^"']*?)["'][^>]*rel\s*=\s*["']canonical["']/i)
      return match?.[1] ? match[1].trim() : null
    } catch {
      return null
    }
  }

  extractViewport(): string | null {
    return this.extractMetaTag("viewport")
  }

  extractCharset(): string | null {
    try {
      const match = this.html.match(/<meta\s+[^>]*charset\s*=\s*["']?([^"'\s>]+)/i)
      return match?.[1] ? match[1].trim() : null
    } catch {
      return null
    }
  }

  extractLanguage(): string | null {
    try {
      const match = this.html.match(/<html[^>]*lang\s*=\s*["']([^"']*?)["']/i)
      return match?.[1] ? match[1].trim() : null
    } catch {
      return null
    }
  }

  extractStructuredData(): any[] {
    try {
      const jsonLdMatches = this.html.match(
        /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gis,
      )
      const structuredData = []

      if (jsonLdMatches) {
        for (const match of jsonLdMatches) {
          try {
            const jsonContent = match.replace(/<script[^>]*>/i, "").replace(/<\/script>/i, "")
            const parsed = JSON.parse(jsonContent)
            structuredData.push(parsed)
          } catch {
            // Skip invalid JSON-LD
          }
        }
      }

      return structuredData
    } catch {
      return []
    }
  }

  private decodeHtmlEntities(text: string): string {
    const entities: Record<string, string> = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&#39;": "'",
      "&apos;": "'",
      "&nbsp;": " ",
    }

    return text.replace(/&[#\w]+;/g, (entity) => {
      return entities[entity] || entity
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    let normalizedUrl: string
    try {
      normalizedUrl = normalizeUrl(url)
    } catch (error) {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 })
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    let response: Response
    try {
      response = await fetch(normalizedUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; SEO-Analyzer/1.0; +https://seo-analyzer.vercel.app)",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5",
          "Accept-Encoding": "gzip, deflate",
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
        signal: controller.signal,
        redirect: "follow",
      })
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === "AbortError") {
        return NextResponse.json({ error: "Request timeout - website took too long to respond" }, { status: 408 })
      }
      return NextResponse.json({ error: "Failed to connect to website" }, { status: 500 })
    }

    clearTimeout(timeoutId)

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `Website returned ${response.status} ${response.statusText}`,
        },
        { status: response.status },
      )
    }

    const contentType = response.headers.get("content-type") || ""
    if (!contentType.includes("text/html")) {
      return NextResponse.json(
        {
          error: "URL does not point to an HTML page",
        },
        { status: 400 },
      )
    }

    const html = await response.text()

    const parser = new HTMLParser(html)

    // Extract comprehensive SEO data
    const seoData = {
      title: parser.extractTitle(),
      description: parser.extractMetaTag("description"),
      keywords: parser.extractMetaTag("keywords"),
      author: parser.extractMetaTag("author"),
      robots: parser.extractMetaTag("robots"),
      viewport: parser.extractViewport(),
      charset: parser.extractCharset(),
      language: parser.extractLanguage(),
      canonical: parser.extractCanonical(),

      // Open Graph tags
      ogTitle: parser.extractMetaTag("", "og:title"),
      ogDescription: parser.extractMetaTag("", "og:description"),
      ogImage: parser.extractMetaTag("", "og:image"),
      ogUrl: parser.extractMetaTag("", "og:url"),
      ogType: parser.extractMetaTag("", "og:type"),
      ogSiteName: parser.extractMetaTag("", "og:site_name"),

      // Twitter Card tags
      twitterCard: parser.extractMetaTag("twitter:card"),
      twitterTitle: parser.extractMetaTag("twitter:title"),
      twitterDescription: parser.extractMetaTag("twitter:description"),
      twitterImage: parser.extractMetaTag("twitter:image"),
      twitterSite: parser.extractMetaTag("twitter:site"),
      twitterCreator: parser.extractMetaTag("twitter:creator"),

      // Additional SEO elements
      structuredData: parser.extractStructuredData(),

      // Response metadata
      responseTime: Date.now(),
      finalUrl: response.url,
      statusCode: response.status,
    }

    return NextResponse.json(seoData)
  } catch (error) {
    console.error("SEO analysis error:", error)
    return NextResponse.json({ error: "Internal server error during analysis" }, { status: 500 })
  }
}
