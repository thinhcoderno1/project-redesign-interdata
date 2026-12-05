import {
  ArrowDownUp,
  Check,
  Cpu,
  Gift,
  Globe2,
  HardDrive,
  MemoryStick,
  Network,
  ShieldCheck,
} from "lucide-react";

const specIcons = [
  [/vCPU|vCore|\bCPU\b/i, Cpu],
  [/RAM|\bDDR\d/i, MemoryStick],
  [/NVMe|SSD/i, HardDrive],
  [/IPv[46]/i, Globe2],
  [/Firewall|Anti\s*DDoS/i, ShieldCheck],
  [/Bandwidth|băng thông/i, ArrowDownUp],
  [/Network|Mbps|Gbps/i, Network],
  [/\btặng\b/i, Gift],
] as const;

export function CanhMePlanSpecs({
  specs,
  className,
}: {
  specs: string[];
  className: string;
}) {
  return (
    <ul className={className} aria-label="Cấu hình" role="list">
      {specs.map((spec, index) => {
        const Icon =
          specIcons.find(([pattern]) => pattern.test(spec))?.[1] ?? Check;
        return (
          <li key={`${index}:${spec}`}>
            <Icon size={16} aria-hidden="true" />
            <span>{spec}</span>
          </li>
        );
      })}
    </ul>
  );
}
