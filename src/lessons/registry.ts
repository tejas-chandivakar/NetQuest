import type { ComponentType } from 'react'
import type { LessonSpec } from '../components/AnimatedLesson'
import type { ConfigureSpec } from '../components/ConfigureStage'
import type { BreakSpec } from '../components/BreakStage'
import type { BuildSpec } from '../components/BuildStage'
import { b1l5Build, b2l1Build, b2l3Build, b4l1Build, b4l4Build } from './builds'
import SubnetCalculator from '../components/SubnetCalculator'
import BinaryBulbs from '../components/BinaryBulbs'
import AddressExplorer from '../components/AddressExplorer'
import EncapBuilder from '../components/EncapBuilder'
import PortMatch from '../components/PortMatch'
import { CableChooser, ClientServer, ConversationOrder, DeviceCast, ZoneSorter } from '../components/FoundationM1'
import { ArpMatcher, MacExplorer } from '../components/FoundationM2'
import { PacketOpener, ProtocolOrder, TcpUdpChooser } from '../components/FoundationM3'
import { FirewallRules, InsideRouter } from '../components/FoundationM4'
import { B4L1Journey, B4L2Journey, B4L3Journey } from './journeys'
import { b2l3Break, b4l3Break } from './foundationBreaks'
import { b1l1Break, b1l2Break, b1l3Break, b1l4Break, b1l5Break } from './breaksM1'
import { b2l1Break, b4l2Break, b4l5Break } from './breaksM2'
import { b2l4Break, b3l2Break, b4l1Break, b4l4Break } from './breaksM3'
import { b2l2Break, b2l5Break, b3l1Break, b3l3Break, b3l4Break, b3l5Break } from './breaksRemaining'
import { b1l1 } from './b1l1'
import { b2l3 } from './b2l3'
import { n2l1 } from './n2l1'
import { n2l5 } from './n2l5'
import { ComponentsLab } from '../components/ComponentsLab'
import { RackView } from '../components/RackView'
import { b1l2, b1l3, b1l4, b1l5 } from './beginner1'
import { b2l1, b2l2, b2l4, b2l5 } from './beginner2'
import { b3l1, b3l2, b3l3, b3l4, b3l5 } from './beginner3'
import { b4l1, b4l2, b4l3, b4l4, b4l5 } from './beginner4'
import { n1l0, n1l0Config } from './n1l0'
import { n1l3, n1l5 } from './ccnaFoundations'
import { n3l1, n3l2, n3l4, n3l4Config } from './ccnaRouting'
import { n1l6, n2l4 } from './ccnaAccess'
import { n1l1, n1l2, n1l7 } from './ccnaFundamentals'
import { n2l7 } from './ccnaDiscovery'
import { n4l3, n4l4 } from './ccnaServices'
import { n5l1, n5l3, n5l4, n5l5 } from './ccnaSecurity'
import { n6l1, n6l2, n6l3 } from './ccnaAutomation'
import { n1l4, n2l2 as n2l2Learn, n2l3 as n2l3Learn } from './ccna1'
import { n3l3 as n3l3Learn, n3l5 as n3l5Learn, n3l6 as n3l6Learn } from './ccna2'
import { n4l1 as n4l1Learn, n4l2 as n4l2Learn, n5l2 as n5l2Learn } from './ccna3'
import { n7l1 as n7l1Learn, n7l2 as n7l2Learn } from './ccna4'
import { n3l3Config } from './configs'
import { n3l3Break } from './breaks'
import { n2l2Break, n2l2Config, n2l3Config } from './switching'
import {
  n3l5Break,
  n3l5Config,
  n3l6Break,
  n3l6Config,
  n4l1Config,
  n4l2Break,
  n4l2Config,
  n5l2Break,
  n5l2Config,
  p2l4Config,
} from './protocols'
import { n7l1Config, n7l2Config } from './projects'
import {
  n1l1Break,
  n1l2Break,
  n1l3Break,
  n2l1Break,
  n2l3Break,
  n2l4Break,
  n3l1Break,
  n3l2Break,
  n3l4Break,
  n4l1Break,
  n5l1Break,
  n7l1Break,
  n7l2Break,
} from './breaksCCNA'
import { p2l2Config, p2l2Break, p2l3Config, p2l3Break, p2l4Break, p2l5Config } from './ccnpLabs'
import { p4l1Config, p4l1Break, p4l3Config } from './ccnpAutomation'
import { p1l1, p1l2, p1l3, p1l4 } from './ccnp1'
import { p2l1, p2l2, p2l3, p2l4, p2l5, p2l6 } from './ccnp2'
import { p3l1, p3l2, p3l3, p3l4, p3l5, p3l6 } from './ccnp3'
import { p4l1, p4l2, p4l3, p4l4 } from './ccnp4'

/** Learn-stage animations that are built. */
export const LESSONS: Record<string, LessonSpec> = {
  b1l1,
  b1l2,
  b1l3,
  b1l4,
  b1l5,
  b2l1,
  b2l2,
  b2l3,
  b2l4,
  b2l5,
  b3l1,
  b3l2,
  b3l3,
  b3l4,
  b3l5,
  b4l1,
  b4l2,
  b4l3,
  b4l4,
  b4l5,
  n1l0,
  n1l1,
  n1l2,
  n1l3,
  n1l4,
  n1l5,
  n1l6,
  n1l7,
  n2l1,
  n2l2: n2l2Learn,
  n2l3: n2l3Learn,
  n2l4,
  n2l5,
  n2l7,
  n3l1,
  n3l2,
  n3l3: n3l3Learn,
  n3l4,
  n3l5: n3l5Learn,
  n3l6: n3l6Learn,
  n4l1: n4l1Learn,
  n4l2: n4l2Learn,
  n4l3,
  n4l4,
  n5l1,
  n5l2: n5l2Learn,
  n5l3,
  n5l4,
  n5l5,
  n6l1,
  n6l2,
  n6l3,
  n7l1: n7l1Learn,
  n7l2: n7l2Learn,
  p1l1,
  p1l2,
  p1l3,
  p1l4,
  p2l1,
  p2l2,
  p2l3,
  p2l4,
  p2l5,
  p2l6,
  p3l1,
  p3l2,
  p3l3,
  p3l4,
  p3l5,
  p3l6,
  p4l1,
  p4l2,
  p4l3,
  p4l4,
}

/** Configure-stage labs that are built. */
export const CONFIGS: Record<string, ConfigureSpec> = {
  n1l0: n1l0Config,
  n2l2: n2l2Config,
  n2l3: n2l3Config,
  n3l3: n3l3Config,
  n3l4: n3l4Config,
  n3l5: n3l5Config,
  n3l6: n3l6Config,
  n4l1: n4l1Config,
  n4l2: n4l2Config,
  n5l2: n5l2Config,
  n7l1: n7l1Config,
  n7l2: n7l2Config,
  p2l2: p2l2Config,
  p2l3: p2l3Config,
  p2l4: p2l4Config,
  p2l5: p2l5Config,
  p4l1: p4l1Config,
  p4l3: p4l3Config,
}

/** Break-it sandboxes that are built. */
export const BREAKS: Record<string, BreakSpec> = {
  b1l1: b1l1Break,
  b1l2: b1l2Break,
  b1l3: b1l3Break,
  b1l4: b1l4Break,
  b1l5: b1l5Break,
  b2l1: b2l1Break,
  b2l2: b2l2Break,
  b2l3: b2l3Break,
  b2l4: b2l4Break,
  b2l5: b2l5Break,
  b3l1: b3l1Break,
  b3l2: b3l2Break,
  b3l3: b3l3Break,
  b3l4: b3l4Break,
  b3l5: b3l5Break,
  b4l1: b4l1Break,
  b4l2: b4l2Break,
  b4l3: b4l3Break,
  b4l4: b4l4Break,
  b4l5: b4l5Break,
  n1l1: n1l1Break,
  n1l2: n1l2Break,
  n1l3: n1l3Break,
  n2l1: n2l1Break,
  n2l2: n2l2Break,
  n2l3: n2l3Break,
  n2l4: n2l4Break,
  n3l1: n3l1Break,
  n3l2: n3l2Break,
  n3l3: n3l3Break,
  n3l4: n3l4Break,
  n3l5: n3l5Break,
  n3l6: n3l6Break,
  n4l1: n4l1Break,
  n4l2: n4l2Break,
  n5l1: n5l1Break,
  n5l2: n5l2Break,
  n7l1: n7l1Break,
  n7l2: n7l2Break,
  p2l2: p2l2Break,
  p2l3: p2l3Break,
  p2l4: p2l4Break,
  p4l1: p4l1Break,
}

/**
 * Interactive tools that stand in for the Configure stage when a lesson is
 * about working something out rather than typing commands.
 */
export const TOOLS: Record<string, ComponentType> = {
  b1l1: ConversationOrder,
  b1l2: CableChooser,
  b1l3: ZoneSorter,
  b1l4: ClientServer,
  b1l5: DeviceCast,
  b2l1: AddressExplorer,
  b2l2: MacExplorer,
  b2l3: ArpMatcher,
  b2l4: AddressExplorer,
  b2l5: BinaryBulbs,
  b3l1: PacketOpener,
  b3l2: EncapBuilder,
  b3l3: TcpUdpChooser,
  b3l4: PortMatch,
  b3l5: ProtocolOrder,
  b4l1: B4L1Journey,
  b4l2: B4L2Journey,
  b4l3: B4L3Journey,
  b4l4: InsideRouter,
  b4l5: FirewallRules,
  n1l1: RackView,
  n1l2: ComponentsLab,
  n1l3: AddressExplorer,
  n1l4: SubnetCalculator,
  n1l5: SubnetCalculator,
  n2l5: ComponentsLab,
}

/** Build-it challenges — a blank-ish canvas the learner fills in themselves. */
export const BUILDS: Record<string, BuildSpec> = {
  b1l5: b1l5Build,
  b2l1: b2l1Build,
  b2l3: b2l3Build,
  b4l1: b4l1Build,
  b4l4: b4l4Build,
}

export const hasLesson = (id: string) =>
  id in LESSONS || id in CONFIGS || id in BREAKS || id in TOOLS || id in BUILDS
export const getLesson = (id: string): LessonSpec | undefined => LESSONS[id]
export const getConfig = (id: string): ConfigureSpec | undefined => CONFIGS[id]
export const getBreak = (id: string): BreakSpec | undefined => BREAKS[id]
export const getTool = (id: string): ComponentType | undefined => TOOLS[id]
export const getBuild = (id: string): BuildSpec | undefined => BUILDS[id]
