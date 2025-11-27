import { UserIntegrationTypeEnum } from "@/types/UserIntegrations";

export const integrationTypeOptions = [
    { label: 'Deribit', value: UserIntegrationTypeEnum.deribit, description: 'Deribit é uma corretora de criptomoedas que possibilita comprar, vender e negociar criptomoedas.', useTesnet: false, enabled: true },
    { label: 'Deribit (Testnet)', value: UserIntegrationTypeEnum.deribitTestnet, description: 'Deribit é uma corretora de criptomoedas que possibilita comprar, vender e negociar criptomoedas.', useTestnet: true, enabled: false },
    { label: 'Bybit', value: UserIntegrationTypeEnum.bybit, description: 'Bybit é uma corretora de criptomoedas que possibilita comprar, vender e negociar criptomoedas.', useTestnet: false, enabled: true },
    { label: 'Bybit (Testnet)', value: UserIntegrationTypeEnum.bybitTestnet, description: 'Bybit é uma corretora de criptomoedas que possibilita comprar, vender e negociar criptomoedas.', useTestnet: true, enabled: false },
]