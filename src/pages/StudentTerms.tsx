import { useTranslation } from "react-i18next";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const NEUTRAL_COLORS = {
  primary: "#12141d",
  secondary: "#4a4e69",
};

const StudentTerms = () => {
  const { t } = useTranslation();
  const sections = t('termsPage.sections', { returnObjects: true }) as Record<string, any>;

  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge 
              variant="outline" 
              className="mb-4 border-2 px-4 py-1.5 text-sm font-medium"
              style={{ borderColor: NEUTRAL_COLORS.secondary, color: NEUTRAL_COLORS.secondary }}
            >
              {t('termsPage.badge')}
            </Badge>
            <h1 
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ color: NEUTRAL_COLORS.primary }}
            >
              {t('termsPage.title')}
            </h1>
            <p className="text-muted-foreground">
              {t('termsPage.lastUpdated')}
            </p>
          </div>

          {/* Introduction */}
          <div 
            className="prose prose-lg max-w-none mb-12"
            style={{ color: NEUTRAL_COLORS.secondary }}
          >
            <p className="text-lg leading-relaxed">
              {t('termsPage.intro')}
            </p>
            <p className="text-base mt-4">
              {t('termsPage.acceptance')}
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-10">
            {Object.entries(sections).map(([key, section]: [string, any]) => (
              <section key={key} className="border-t pt-8 first:border-t-0 first:pt-0">
                <h2 
                  className="text-2xl font-bold mb-6"
                  style={{ color: NEUTRAL_COLORS.primary }}
                >
                  {section.title}
                </h2>
                
                {section.content && (
                  <p 
                    className="text-base leading-relaxed mb-4"
                    style={{ color: NEUTRAL_COLORS.secondary }}
                  >
                    {section.content}
                  </p>
                )}

                {section.subsections && (
                  <div className="space-y-6">
                    {Object.entries(section.subsections).map(([subKey, sub]: [string, any]) => (
                      <div key={subKey}>
                        <h3 
                          className="text-lg font-semibold mb-3"
                          style={{ color: NEUTRAL_COLORS.primary }}
                        >
                          {sub.title}
                        </h3>
                        {sub.content && (
                          <p 
                            className="text-base leading-relaxed mb-3"
                            style={{ color: NEUTRAL_COLORS.secondary }}
                          >
                            {sub.content}
                          </p>
                        )}
                        {sub.items && (
                          <ul className="space-y-2 ml-4">
                            {sub.items.map((item: string, idx: number) => (
                              <li 
                                key={idx}
                                className="flex items-start gap-2 text-base"
                                style={{ color: NEUTRAL_COLORS.secondary }}
                              >
                                <span className="text-muted-foreground mt-1.5">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.items && (
                  <ul className="space-y-2 ml-4">
                    {section.items.map((item: string, idx: number) => (
                      <li 
                        key={idx}
                        className="flex items-start gap-2 text-base"
                        style={{ color: NEUTRAL_COLORS.secondary }}
                      >
                        <span className="text-muted-foreground mt-1.5">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Special table for subscriptions */}
                {section.table && (
                  <div className="overflow-x-auto mt-4">
                    <ScrollArea className="w-full">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="border-b-2" style={{ borderColor: NEUTRAL_COLORS.secondary }}>
                            {section.table.headers.map((header: string, idx: number) => (
                              <th 
                                key={idx} 
                                className="text-left py-3 px-4 font-semibold"
                                style={{ color: NEUTRAL_COLORS.primary }}
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row: string[], rowIdx: number) => (
                            <tr key={rowIdx} className="border-b border-muted">
                              {row.map((cell: string, cellIdx: number) => (
                                <td 
                                  key={cellIdx} 
                                  className="py-3 px-4"
                                  style={{ color: NEUTRAL_COLORS.secondary }}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </ScrollArea>
                  </div>
                )}

                {section.contact && (
                  <div 
                    className="mt-4 p-4 rounded-lg bg-muted/50"
                    style={{ color: NEUTRAL_COLORS.secondary }}
                  >
                    {section.contact.map((line: string, idx: number) => (
                      <p key={idx} className="text-sm">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
      
      <LandingFooter hideCTA variant="neutral" />
    </div>
  );
};

export default StudentTerms;
