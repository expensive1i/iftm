"use client";

import { BarList } from "@/components/admin/charts";
import { AdminPage, Card } from "@/components/admin/ui";
import { mapOne, useOne } from "@/hooks/use-one";
import { call, listCategories, listTrends } from "@/lib/api";

/*
 * Trends & topics: the hashtags people use most, and the topics they
 * choose from when they start a campaign. To look at only: the API can't
 * pin, hide or change them yet.
 */
const loadTags = async () =>
  mapOne(
    await call(
      listTrends({ query: { limit: 20 } }),
      "We couldn’t load the hashtags.",
    ),
    (d) => d,
  );

const loadTopics = async () =>
  mapOne(
    await call(
      listCategories({ query: { type: "campaign" } }),
      "We couldn’t load the topics.",
    ),
    (d) => d,
  );

export function TrendsAdminPage() {
  const tags = useOne(loadTags, "tags");
  const topics = useOne(loadTopics, "topics");

  return (
    <AdminPage
      title="Trends & topics"
      description="Hashtags people are using, and the topics they choose from."
    >
      <div className="grid items-start gap-3 xl:grid-cols-2">
        <Card title="Hashtags used most">
          <BarList
            rows={(tags.item ?? []).map((t) => ({
              key: String(t.id),
              label: `#${t.name.replace(/^#/, "")}`,
              n: t.count,
            }))}
            empty={tags.problem ?? (tags.item ? "None yet" : "Loading…")}
          />
        </Card>
        <Card title="Campaign topics">
          <ul className="divide-y divide-(--line)">
            {topics.item?.map((t) => (
              <li key={t.id} className="py-3">
                <span className="block text-[0.8125rem] font-semibold text-foreground">
                  {t.name.trim()}
                </span>
                {t.description && (
                  <span className="block text-xs text-muted">
                    {t.description}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {!topics.item?.length && (
            <p className="py-4 text-[0.8125rem] text-muted">
              {topics.problem ?? (topics.item ? "None yet" : "Loading…")}
            </p>
          )}
        </Card>
      </div>
    </AdminPage>
  );
}
