<script setup lang="ts">
import { computed } from "vue";

import { buildOrderView, demoOrder, useScenario } from "@/entities/order";
import OrderActions from "@/features/order-actions/ui/OrderActions.vue";
import UiIcon from "@/shared/ui/UiIcon.vue";
import AppHeader from "@/widgets/app-header/AppHeader.vue";
import ItemsTable from "@/widgets/items-table/ItemsTable.vue";
import MobileTotalBar from "@/widgets/mobile-total-bar/MobileTotalBar.vue";
import OrderOverview from "@/widgets/order-overview/OrderOverview.vue";
import OrderSummary from "@/widgets/order-summary/OrderSummary.vue";
import PayerDetails from "@/widgets/payer-details/PayerDetails.vue";
import PaymentCard from "@/widgets/payment-card/PaymentCard.vue";
import ProcessingStatus from "@/widgets/processing-status/ProcessingStatus.vue";

const REPOSITORY_URL = "https://github.com/ramach05/buyer-cabinet";

const scenarioId = useScenario();
const view = computed(() => buildOrderView(demoOrder, scenarioId.value));
</script>

<template>
  <div class="min-h-dvh bg-slate-50">
    <AppHeader />

    <main class="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 xl:pb-12">
      <div class="flex flex-col gap-4">
        <p
          class="flex items-start gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2 text-[12px] leading-relaxed text-slate-500"
        >
          <UiIcon name="info" class="mt-0.5 size-4 shrink-0 text-slate-400" />
          <span>
            Прототип кабинета покупателя. Реквизиты и счёт вымышленные: оплата не проводится.
          </span>
        </p>

        <OrderActions :view="view" />

        <div
          class="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start xl:gap-6"
        >
          <div class="flex min-w-0 flex-col gap-4">
            <OrderOverview :view="view" />
            <ProcessingStatus :view="view" />
            <ItemsTable :view="view" />
          </div>

          <aside class="flex flex-col gap-4">
            <OrderSummary :view="view" />
            <PaymentCard :view="view" />
            <PayerDetails :payer="demoOrder.payer" />
          </aside>
        </div>
      </div>
    </main>

    <footer class="border-t border-slate-200 bg-white">
      <div
        class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 pt-5 pb-24 text-[12px] text-slate-500 sm:px-6 xl:pb-5"
      >
        <p>Демонстрационный прототип кабинета покупателя. Данные и счёт вымышленные.</p>
        <a
          class="inline-flex min-h-9 items-center rounded font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          :href="REPOSITORY_URL"
          target="_blank"
          rel="noreferrer"
        >
          Исходный код на GitHub
        </a>
      </div>
    </footer>

    <MobileTotalBar :view="view" />
  </div>
</template>
