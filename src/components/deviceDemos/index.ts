import type { ComponentType } from 'react'
import { HubSim } from './HubSim'
import { APSim } from './APSim'
import { FirewallSim } from './FirewallSim'
import { ONTSim } from './ONTSim'
import { HomeRouterSim } from './HomeRouterSim'

export const DEVICE_DEMOS: Record<string, ComponentType> = {
  hub: HubSim,
  'access-point': APSim,
  firewall: FirewallSim,
  ont: ONTSim,
  'home-router': HomeRouterSim,
}
