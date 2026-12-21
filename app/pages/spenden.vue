<template lang="pug">
  v-container.py-8(class='campaign-page')
    header.donation-heading
      .text-overline.text-primary EC-NORDBUND · SPENDEN
      h1.text-h3.text-md-h2.font-weight-bold.mb-4 Spenden für den EC-Nordbund
      p.text-body-1.text-medium-emphasis Unterstütze die Kinder- und Jugendarbeit im EC-Nordbund.

    section.campaign-entry(
      v-for='campaign in campaigns',
      :key='campaign.id',
      :aria-labelledby='`${campaign.id}-title`'
    )
      header.campaign-heading
        .text-overline.text-primary SPENDENKAMPAGNE
        h2.text-h4.font-weight-bold.mb-3(:id='`${campaign.id}-title`')
          | {{ campaign.title }}
        .text-body-1.text-medium-emphasis.campaign-intro(v-if='campaign.intro')
          MDC(:value='campaign.intro')

      section.campaign-barometer(:aria-label='`Spendenbarometer: ${campaign.title}`')
        .d-flex.flex-wrap.justify-space-between.align-end.ga-4.mb-5
          div
            h3.text-h5.font-weight-bold.mb-2 Spendenbarometer
            p.text-body-2.text-medium-emphasis.mb-0(v-if='campaign.updatedAt')
              | Stand: {{ campaign.updatedAt }}
          .campaign-total
            span.campaign-total__label Bereits gesammelt
            strong.campaign-total__amount {{ formatMoney(campaign.collectedAmount) }}
            span.campaign-total__goal von {{ formatMoney(campaign.target) }}

        .campaign-meter(
          role='progressbar',
          :aria-valuenow='campaign.collectedAmount',
          :aria-valuemin='0',
          :aria-valuemax='campaign.target',
          :aria-label='`Spendensumme: ${formatMoney(campaign.collectedAmount)} von ${formatMoney(campaign.target)}`'
        )
          .campaign-meter__segment(
            v-for='(source, index) in campaign.visibleSources',
            :key='`${campaign.id}-${source.name}`',
            :class='{ "campaign-meter__segment--first": index === 0 }',
            :style='{ width: `${isMeterVisible ? (source.amount / campaign.target) * 100 : 0}%`, backgroundColor: source.color }',
            aria-hidden='true'
          )
          .campaign-meter__remaining(
            :style='{ width: `${isMeterVisible ? (campaign.remainingAmount / campaign.target) * 100 : 0}%` }',
            aria-hidden='true'
          )

        .campaign-legend(aria-label='Finanzierungsquellen und Beträge')
          .campaign-legend__row(
            v-for='source in campaign.visibleSources',
            :key='`${campaign.id}-legend-${source.name}`'
          )
            .campaign-legend__name
              span.campaign-legend__swatch(:style='{ backgroundColor: source.color }', aria-hidden='true')
              span {{ source.name }}
            strong.campaign-legend__amount {{ formatMoney(source.amount) }}
          .campaign-legend__row.campaign-legend__row--remaining
            .campaign-legend__name
              span.campaign-legend__swatch(aria-hidden='true')
              span Fehlt noch
            strong.campaign-legend__amount {{ formatMoney(campaign.remainingAmount) }}

        p.campaign-progress.text-body-2.text-medium-emphasis
          | {{ campaign.progressPct }} % des Spendenziels sind erreicht.

      section.campaign-description(v-if='campaign.description')
        h3.text-h5.font-weight-bold.mb-3
          | {{ campaign.descriptionTitle || 'Gemeinsam Jugendarbeit stärken' }}
        .text-body-1.campaign-formatted-text.mb-0
          MDC(:value='campaign.description')

      section.campaign-support(v-if='hasCampaignSupport(campaign)')
        .campaign-support__payment(v-if='campaign.donation.bankName || campaign.donation.iban')
          h3.text-h5.font-weight-bold.mb-4 Für diese Kampagne spenden
          dl.campaign-account
            .campaign-account__row(v-if='campaign.donation.recipient')
              dt Empfänger
              dd {{ campaign.donation.recipient }}
            .campaign-account__row(v-if='campaign.donation.bankName')
              dt Bank
              dd {{ campaign.donation.bankName }}
            .campaign-account__row(v-if='campaign.donation.iban')
              dt IBAN
              dd {{ campaign.donation.iban }}
            .campaign-account__row(v-if='campaign.donation.bic')
              dt BIC
              dd {{ campaign.donation.bic }}
            .campaign-account__row(v-if='campaign.donation.purpose')
              dt Verwendungszweck
              dd {{ campaign.donation.purpose }}
          .d-flex.flex-wrap.ga-2.mt-4
            v-btn(
              v-if='campaign.donation.iban',
              variant='outlined',
              size='small',
              :prepend-icon='mdiContentCopy',
              @click='copyValue(campaign.donation.iban, "IBAN")'
            ) IBAN kopieren
            v-btn(
              v-if='campaign.donation.purpose',
              variant='outlined',
              size='small',
              :prepend-icon='mdiContentCopy',
              @click='copyValue(campaign.donation.purpose, "Verwendungszweck")'
            ) Verwendungszweck kopieren
          .text-body-2.campaign-formatted-text.mt-4(v-if='campaign.donation.infoText')
            MDC(:value='campaign.donation.infoText')
          .campaign-qr-grid(v-if='campaign.donation.qrCode || campaign.donation.qrText')
            v-img(
              v-if='campaign.donation.qrCode',
              :src='campaign.donation.qrCode',
              :alt='"QR-Code für die Spende"',
              width='140',
              height='140',
              class='campaign-qr-image',
              contain
            )
            .campaign-qr-grid__text(v-if='campaign.donation.qrText')
              MDC(:value='campaign.donation.qrText')

    section.regular-donations(aria-labelledby='regular-donations-title')
      .text-overline.text-primary ALLGEMEINE UNTERSTÜTZUNG
      h2#regular-donations-title.text-h4.font-weight-bold.mb-3
        | {{ regularDonations.title }}
      .text-body-1.campaign-formatted-text(v-if='regularDonations.description')
        MDC(:value='regularDonations.description')
      dl.campaign-account
        .campaign-account__row(v-if='regularDonations.recipient')
          dt Empfänger
          dd {{ regularDonations.recipient }}
        .campaign-account__row(v-if='regularDonations.bankName')
          dt Bank
          dd {{ regularDonations.bankName }}
        .campaign-account__row(v-if='regularDonations.iban')
          dt IBAN
          dd {{ regularDonations.iban }}
        .campaign-account__row(v-if='regularDonations.bic')
          dt BIC
          dd {{ regularDonations.bic }}
        .campaign-account__row(v-if='regularDonations.purpose')
          dt Verwendungszweck
          dd {{ regularDonations.purpose }}
      .d-flex.flex-wrap.ga-2.mt-4
        v-btn(
          v-if='regularDonations.iban',
          variant='outlined',
          size='small',
          :prepend-icon='mdiContentCopy',
          @click='copyValue(regularDonations.iban, "IBAN")'
        ) IBAN kopieren
        v-btn(
          v-if='regularDonations.purpose',
          variant='outlined',
          size='small',
          :prepend-icon='mdiContentCopy',
          @click='copyValue(regularDonations.purpose, "Verwendungszweck")'
        ) Verwendungszweck kopieren
      .text-body-2.campaign-formatted-text.mt-4(v-if='regularDonations.infoText')
        MDC(:value='regularDonations.infoText')
      .campaign-qr-grid(v-if='regularDonations.qrCode || regularDonations.qrText')
        v-img(
          v-if='regularDonations.qrCode',
          :src='regularDonations.qrCode',
          :alt='"QR-Code für die Spende"',
          width='140',
          height='140',
          class='campaign-qr-image',
          contain
        )
        .campaign-qr-grid__text
          .text-body-2.campaign-formatted-text(v-if='regularDonations.qrText')
            MDC(:value='regularDonations.qrText')
      .text-body-2.campaign-formatted-text.mt-4(v-if='regularDonations.afterQrText')
        MDC(:value='regularDonations.afterQrText')

    section.campaign-contacts(v-if='campaignContacts.length')
      h2.text-h4.font-weight-bold.mb-5 Kontakt
      .campaign-contact(v-for='contact in campaignContacts', :key='contact.key')
        v-img.campaign-contact__photo(
          v-if='contact.photo',
          :src='contact.photo',
          :alt='contact.name || "Kontaktperson"',
          cover
        )
        div.campaign-contact__details
          p.font-weight-bold.mb-1(v-if='contact.name') {{ contact.name }}
          a.d-block.mb-1(v-if='contact.email', :href='`mailto:${contact.email}`') {{ contact.email }}
          a.d-block(v-if='contact.phone', :href='`tel:${contact.phone}`') {{ contact.phone }}

    v-snackbar(v-model='copySnackbar', :timeout='2500')
      | {{ copyMessage }}

</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { mdiContentCopy } from '@mdi/js'
import copy from '~/helpers/copy'
import { assetUrl } from '~/utils/assetUrl'

const normalizeCmsImage = (path?: string | null) => {
  if (!path || path.startsWith('blob:')) return ''

  const cleaned = path.trim()
    .replace(/^\/spenden\/spendenkampagne\//, '/spendenkampagne/')
    .replace(/^spenden\/spendenkampagne\//, 'spendenkampagne/')

  if (cleaned.startsWith('spendenkampagne/')) {
    return `/${cleaned}`
  }

  return assetUrl(cleaned)
}

interface CampaignView {
  id: string
  title: string
  intro: string
  descriptionTitle: string
  description: string
  target: number
  updatedAt: string
  donation: { recipient: string; bankName: string; iban: string; bic: string; purpose: string; infoText: string; qrCode: string; qrText: string }
  contact: { name: string; email: string; phone: string; photo: string }
  visibleSources: { name: string; amount: number; color: string }[]
  collectedAmount: number
  remainingAmount: number
  progressPct: number
}

const fallbackCampaigns = [
  {
    title: 'Eine halbe Stelle, die viel bewegt',
    intro:
      'Für eine weitere 50%-Jugendreferentenstelle möchten wir die Finanzierung der nächsten zwei Jahre gemeinsam sichern.',
    descriptionTitle: 'Gemeinsam Jugendarbeit stärken',
    description:
      'Eine zusätzliche Jugendreferentenstelle schafft mehr Raum für junge Menschen, begleitet Ehrenamtliche und stärkt die Arbeit des EC-Nordbunds. Für die Finanzierung über zwei Jahre werden insgesamt 72.000 Euro benötigt.',
    target: 72000,
    updatedAt: '15.10.2026',
    donation: {
      recipient: 'EC-Nordbund',
      bankName: 'Sparkasse Südholstein',
      iban: 'DE47 2305 1030 0510 8336 43',
      bic: 'NOLADE21SHO',
      purpose: 'Spendenkampagne Jugendreferentenstelle',
      infoText: '',
      qrCode: '',
      qrText: '',
    },
    contact: { name: '', email: '', phone: '', photo: '' },
    sources: [
      { name: 'Einzelspenden', amount: 13450, color: '#e94c65' },
      { name: 'VG-Ostergabe', amount: 8394, color: '#70b4d0' },
      { name: 'EC-Sammelaktionen', amount: 7345, color: '#8bbf52' },
      { name: 'Spendenseiten', amount: 2623, color: '#f3ca36' },
      { name: 'Stiftungen', amount: 0, color: '#e97845' },
    ],
  },
]

const fallbackRegularDonations = {
  recipient: 'EC-Nordbund',
  title: 'Regulär spenden',
  description:
    'Mit einer allgemeinen Spende unterstützt du die laufende Kinder- und Jugendarbeit des EC-Nordbunds.',
  bankName: 'Sparkasse Südholstein',
  iban: 'DE47 2305 1030 0510 8336 43',
  bic: 'NOLADE21SHO',
  purpose: 'Allgemeine Spende EC-Nordbund',
  infoText: '',
  qrCode: '',
  qrText: '',
  afterQrText: '',
}

const { data: campaignData } = await useAsyncData('spendenkampagne', () =>
  queryCollection('spendenkampagne').first(),
)

const isMeterVisible = ref(false)
const campaigns = computed<CampaignView[]>(() =>
  (campaignData.value?.campaigns ?? fallbackCampaigns).map(
    (campaign, index) => {
      const target = Math.max(Number(campaign.target ?? 1), 1)
      const sources = (campaign.sources ?? []).map((source) => ({
        name: source.name || 'Finanzierungsquelle',
        amount: Number(source.amount ?? 0),
        color: source.color || '#9e9e9e',
      }))
      const collectedAmount = sources.reduce(
        (total, source) => total + source.amount,
        0,
      )
      const donation = campaign.donation
      const contact = campaign.contact

      return {
        id: `campaign-${index}`,
        title: campaign.title || 'Spendenkampagne',
        intro: campaign.intro || '',
        descriptionTitle: campaign.descriptionTitle || 'Gemeinsam Jugendarbeit stärken',
        description: campaign.description || '',
        target,
        updatedAt: campaign.updatedAt || '',
        donation: {
          recipient: donation?.recipient || '',
          bankName: donation?.bankName || '',
          iban: donation?.iban || '',
          bic: donation?.bic || '',
          purpose: donation?.purpose || '',
          infoText: donation?.infoText || '',
          qrCode: normalizeCmsImage(donation?.qrCode),
          qrText: donation?.qrText || '',
        },
        contact: {
          name: contact?.name || '',
          email: contact?.email || '',
          phone: contact?.phone || '',
          photo: normalizeCmsImage(contact?.photo),
        },
        visibleSources: sources
          .filter((source) => source.amount > 0)
          .sort((first, second) => second.amount - first.amount),
        collectedAmount,
        remainingAmount: Math.max(target - collectedAmount, 0),
        progressPct: Math.min(Math.round((collectedAmount / target) * 100), 100),
      }
    },
  ),
)

const regularDonations = computed(() => ({
  recipient:
    campaignData.value?.regularDonations?.recipient ||
    fallbackRegularDonations.recipient,
  title:
    campaignData.value?.regularDonations?.title ||
    fallbackRegularDonations.title,
  description:
    campaignData.value?.regularDonations?.description ||
    fallbackRegularDonations.description,
  bankName:
    campaignData.value?.regularDonations?.bankName ||
    fallbackRegularDonations.bankName,
  iban:
    campaignData.value?.regularDonations?.iban || fallbackRegularDonations.iban,
  bic:
    campaignData.value?.regularDonations?.bic || fallbackRegularDonations.bic,
  purpose:
    campaignData.value?.regularDonations?.purpose ||
    fallbackRegularDonations.purpose,
  infoText:
    campaignData.value?.regularDonations?.infoText ||
    fallbackRegularDonations.infoText,
  qrCode: normalizeCmsImage(
    campaignData.value?.regularDonations?.qrCode ||
      fallbackRegularDonations.qrCode,
  ),
  qrText:
    campaignData.value?.regularDonations?.qrText ||
    fallbackRegularDonations.qrText,
  afterQrText:
    campaignData.value?.regularDonations?.afterQrText ||
    fallbackRegularDonations.afterQrText,
}))

const campaignContacts = computed(() =>
  campaigns.value
    .map((campaign, index) => ({
      key: `campaign-contact-${index}`,
      name: campaign.contact.name,
      email: campaign.contact.email,
      phone: campaign.contact.phone,
      photo: campaign.contact.photo,
    }))
    .filter((contact) => contact.name || contact.email || contact.phone || contact.photo),
)

const hasCampaignSupport = (campaign: CampaignView) =>
  Boolean(
    campaign.donation.recipient ||
      campaign.donation.bankName ||
      campaign.donation.iban ||
      campaign.donation.infoText ||
      campaign.donation.qrCode ||
      campaign.donation.qrText,
  )
const hasContact = (campaign: CampaignView) =>
  Object.values(campaign.contact).some(Boolean)
const copySnackbar = ref(false)
const copyMessage = ref('')

const copyValue = async (value: string, label: string) => {
  try {
    await copy(value)
    copyMessage.value = `${label} in die Zwischenablage kopiert`
  } catch {
    copyMessage.value = 'Kopieren nicht möglich'
  }
  copySnackbar.value = true
}

const formatMoney = (value: number) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2,
  }).format(value)

onMounted(() => {
  requestAnimationFrame(() => {
    isMeterVisible.value = true
  })
})

useHead({
  title: 'Spenden',
  meta: [
    {
      name: 'description',
      content: 'Unterstütze die Kinder- und Jugendarbeit im EC-Nordbund.',
    },
  ],
})

useSeoMeta({
  description: 'Unterstütze die Kinder- und Jugendarbeit im EC-Nordbund.',
})
</script>

<style scoped lang="scss">
.campaign-page {
  max-width: 1040px;
}

.donation-heading {
  max-width: 760px;
  margin: 0 auto 48px;
  text-align: center;
}

.campaign-entry {
  max-width: 760px;
  margin: 0 auto 48px;
}

.campaign-heading {
  max-width: 760px;
  margin: 0 auto 24px;
  text-align: center;
}

.campaign-intro {
  max-width: 650px;
  margin: 0 auto;
  color: rgba(0, 0, 0, 0.82);
}

.campaign-barometer {
  max-width: 760px;
  margin: 0 auto;
  padding: 28px 32px 24px;
  border: 1px solid rgba(35, 67, 94, 0.14);
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 12px 32px rgba(27, 52, 73, 0.07);
}

.campaign-total {
  display: grid;
  justify-items: end;
  line-height: 1.3;
}

.campaign-total__label,
.campaign-total__goal {
  color: rgba(0, 0, 0, 0.62);
  font-size: 0.875rem;
}

.campaign-total__amount {
  color: #244b68;
  font-size: 1.75rem;
}

.campaign-meter {
  display: flex;
  width: 100%;
  height: 30px;
  overflow: hidden;
  border-radius: 999px;
  background: #d3d5d6;
}

.campaign-meter__segment,
.campaign-meter__remaining {
  flex: 0 0 auto;
  height: 100%;
  transition: width 900ms cubic-bezier(0.2, 0.75, 0.3, 1);
}

.campaign-meter__segment {
  border-right: 2px solid #fff;
}

.campaign-meter__segment--first {
  border-radius: 999px 0 0 999px;
}

.campaign-meter__remaining {
  background: #d3d5d6;
}

.campaign-meter__scale {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  color: rgba(0, 0, 0, 0.62);
  font-size: 0.75rem;
}

.campaign-legend {
  max-width: 540px;
  margin: 28px auto 0;
}

.campaign-legend__row {
  display: flex;
  min-height: 38px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid rgba(35, 67, 94, 0.1);
}

.campaign-legend__row--remaining {
  border-bottom: 0;
  color: #4a5963;
}

.campaign-legend__name {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}

.campaign-legend__swatch {
  width: 13px;
  height: 13px;
  flex: 0 0 13px;
  border-radius: 50%;
  background: #d3d5d6;
}

.campaign-legend__amount {
  white-space: nowrap;
}

.campaign-progress {
  margin: 18px 0 0;
  text-align: right;
}

.campaign-description {
  max-width: 760px;
  margin: 44px auto 0;
    color: rgba(0, 0, 0, 0.82);
}

.campaign-support {
  display: grid;
  max-width: 760px;
  grid-template-columns: 1fr;
  gap: 32px;
  margin: 44px auto 0;
  padding-top: 28px;
  border-top: 1px solid rgba(35, 67, 94, 0.14);
}

.regular-donations {
  max-width: 760px;
  margin: 56px auto 0;
  padding-top: 32px;
  border-top: 2px solid rgba(35, 67, 94, 0.18);
}

.campaign-account {
  margin: 0;
}

.campaign-account__row {
  display: grid;
  grid-template-columns: minmax(200px, 0.5fr) minmax(0, 1fr);
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(35, 67, 94, 0.1);
}

.campaign-account__row dt {
  min-width: 0;
  overflow-wrap: anywhere;
  color: rgba(0, 0, 0, 0.62);
}

.campaign-account__row dd {
  margin: 0;
  overflow-wrap: anywhere;
  font-weight: 600;
}

.campaign-contact__photo {
  width: 96px;
  height: 96px;
  flex: 0 0 96px;
  border-radius: 50%;
}

  .campaign-contact__photo :deep(.v-img__img) {
    object-position: center;
  }

  .campaign-formatted-text {
    color: rgba(0, 0, 0, 0.82);
  }

  .campaign-formatted-text :deep(p) {
    margin: 0 0 0.75em;
  }

  .campaign-formatted-text :deep(p:last-child) {
    margin-bottom: 0;
  }

  .campaign-formatted-text :deep(ul),
  .campaign-formatted-text :deep(ol) {
    margin: 0 0 0.75em;
    padding-left: 1.25em;
  }

  .campaign-qr-grid {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr);
    gap: 18px;
    align-items: center;
    margin-top: 18px;
  }

  .campaign-qr-grid__text {
    min-width: 0;
  }

  .campaign-qr-image {
    width: 140px !important;
    height: 140px !important;
    flex: 0 0 140px;
  }

  .campaign-contacts {
    max-width: 760px;
    margin: 56px auto 0;
  }

  .campaign-contact {
    display: grid;
    grid-template-columns: 96px minmax(0, 1fr);
    align-items: center;
    gap: 16px;
  }

  .campaign-contact__photo {
    object-fit: cover;
  }

  .campaign-contact__photo :deep(.v-responsive__sizer) {
    display: none;
  }

  .campaign-contact__details {
    min-width: 0;
  }

@media (max-width: 600px) {
  .campaign-heading {
    margin-bottom: 32px;
    text-align: left;
  }

  .campaign-barometer {
    padding: 22px 18px 18px;
  }

  .campaign-total {
    justify-items: start;
  }

  .campaign-support {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .campaign-account__row {
    grid-template-columns: 1fr;
    gap: 2px;
  }

  .campaign-qr-grid {
    grid-template-columns: 1fr;
  }

  .campaign-contact {
    grid-template-columns: 72px minmax(0, 1fr);
    align-items: start;
  }

  .campaign-contact__photo {
    width: 72px;
    height: 72px;
    flex-basis: 72px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .campaign-meter__segment,
  .campaign-meter__remaining {
    transition: none;
  }
}
</style>
