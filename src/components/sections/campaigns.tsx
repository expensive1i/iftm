import { CampaignCard } from "@/components/sections/campaign-card";
import { CampaignSlider } from "@/components/sections/campaign-slider";
import { Container } from "@/components/ui/container";
import { WriteOn } from "@/components/ui/write-on";
import { campaigns as kept, type Campaign } from "@/config/campaigns";
import { readHomeCampaigns } from "@/lib/campaigns/server";

/**
 * Campaigns from the network (as in "Our Campaigns" on the current site):
 * the title on the left with the slider controls on the right, then the
 * cards in a one-row slider. They come from the API; if it doesn't answer,
 * the copies in config/campaigns.ts stand in.
 */
async function homeCampaigns(): Promise<Campaign[]> {
  const live = await readHomeCampaigns().catch(() => []);
  if (live.length === 0) return kept;
  return live
    .filter((c) => c.createdAt)
    .map((c) => ({
      slug: c.id,
      title: c.title,
      excerpt: c.excerpt,
      country: c.country,
      date: c.createdAt,
      author: c.author.name,
      // Our own crop of the photo where we have one.
      image:
        kept.find((k) => k.slug === c.id)?.image ??
        (c.cover ? { src: c.cover } : undefined),
    }));
}

export async function Campaigns() {
  const campaigns = await homeCampaigns();
  return (
    <section aria-labelledby="campaigns-title" className="border-t bg-white">
      <Container className="py-16 sm:py-20 lg:max-w-[80rem] lg:py-24">
        <CampaignSlider
          label="Campaigns"
          header={
            <>
              <p className="text-sm font-semibold tracking-[0.18em] text-primary uppercase">
                Campaigns
              </p>
              <WriteOn
                id="campaigns-title"
                className="mt-4 max-w-[22ch] [font-family:Cambria,Georgia,serif] text-[2.25rem]/[2.75rem] font-medium text-balance text-black sm:text-[2.75rem]/[3.375rem] lg:text-[3.25rem]/[3.875rem]"
                text="Citizens asking where the money went."
              />
            </>
          }
        >
          {campaigns.map((c) => (
            <li
              key={c.slug}
              className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
            >
              <CampaignCard campaign={c} />
            </li>
          ))}
        </CampaignSlider>
      </Container>
    </section>
  );
}
