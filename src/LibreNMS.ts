import { LibreNMSConfig, Device, Port, Alert, Bill, ApiResponse, AddDeviceInput, ListDevicesOptions, DeviceAvailability, DeviceOutage, DeviceGroup, ArpEntry, ListPortsOptions, PortIpInfo, PortTransceiver, Vlan, NetworkLink, FdbEntry, FdbDetailEntry, NacEntry, Service, ListServicesOptions, AddServiceInput, BgpSession, BgpCounter, IpAddress, IpNetwork, IpsecTunnel, OspfNeighbour, OspfPort, Ospfv3Neighbour, Ospfv3Port, Vrf, MplsService, MplsSap, LogEntry, SyslogEntry, AddEventLogInput } from './types';

export class LibreNMS {
    private config: LibreNMSConfig;

    constructor(config: LibreNMSConfig) {
        this.config = config;
        if (this.config.url.endsWith('/')) {
            this.config.url = this.config.url.slice(0, -1);
        }
    }

    private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.config.url}/api/v0/${endpoint}`;
        const headers = {
            'X-Auth-Token': this.config.token,
            'Content-Type': 'application/json',
            ...options.headers,
        };

        const response = await fetch(url, {
            ...options,
            headers,
        });

        if (!response.ok) {
            throw new Error(`LibreNMS API Error: ${response.status} ${response.statusText}`);
        }

        return response.json() as Promise<T>;
    }

    /**
     * List all devices
     */
    /**
     * List all devices with optional filtering
     */
    public async getDevices(options: ListDevicesOptions = {}): Promise<Device[]> {
        const queryParams = new URLSearchParams();
        if (options.order) queryParams.append('order', options.order);
        if (options.type) queryParams.append('type', options.type);
        if (options.query) queryParams.append('query', options.query);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `devices?${queryString}` : 'devices';

        type DeviceResponse = { devices: Device[]; status: string; count: number };
        const data = await this.request<DeviceResponse>(endpoint);
        return data.devices;
    }

    /**
     * Add a new device
     */
    public async addDevice(input: AddDeviceInput): Promise<Device> {
        const data = await this.request<{ devices: Device[], message: string }>('devices', {
            method: 'POST',
            body: JSON.stringify(input),
        });
        return data.devices[0];
    }

    /**
     * Delete a device
     * @param hostname Hostname or Device ID
     */
    public async deleteDevice(hostname: string | number): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`devices/${hostname}`, {
            method: 'DELETE',
        });
    }

    /**
     * Trigger device discovery
     * @param hostname Hostname or Device ID
     */
    public async discoverDevice(hostname: string | number): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`devices/${hostname}/discover`);
    }

    /**
     * Get device availability
     * @param hostname Hostname or Device ID
     */
    public async getDeviceAvailability(hostname: string | number): Promise<DeviceAvailability[]> {
        const data = await this.request<{ availability: DeviceAvailability[] }>(`devices/${hostname}/availability`);
        return data.availability;
    }

    /**
     * Get device outages
     * @param hostname Hostname or Device ID
     */
    public async getDeviceOutages(hostname: string | number): Promise<DeviceOutage[]> {
        const data = await this.request<{ outages: DeviceOutage[] }>(`devices/${hostname}/outages`);
        return data.outages;
    }

    /**
     * Check if device is under maintenance
     * @param hostname Hostname or Device ID
     */
    public async getDeviceMaintenance(hostname: string | number): Promise<boolean> {
        const data = await this.request<{ is_under_maintenance: boolean }>(`devices/${hostname}/maintenance`);
        return data.is_under_maintenance;
    }

    /**
     * Update device field
     * @param hostname Hostname or Device ID
     * @param field Field name(s)
     * @param data Value(s)
     */
    public async updateDeviceField(hostname: string | number, field: string | string[], data: any | any[]): Promise<{ status: string; message: string }> {
        const payload = { field, data };
        const response = await this.request<{ status: string; message: string }[]>(`devices/${hostname}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
        });
        return response[0];
    }

    /**
     * Rename device
     * @param hostname Current Hostname or Device ID
     * @param newHostname New Hostname
     */
    public async renameDevice(hostname: string | number, newHostname: string): Promise<{ status: string; message: string }> {
        const response = await this.request<{ status: string; message: string }[]>(`devices/${hostname}/rename/${newHostname}`, {
            method: 'PATCH',
        });
        return response[0];
    }

    /**
     * Get device groups
     * @param hostname Hostname or Device ID
     */
    public async getDeviceGroups(hostname: string | number): Promise<DeviceGroup[]> {
        const response = await this.request<{ groups: DeviceGroup[] }[]>(`devices/${hostname}/groups`);
        // The API returns an array of objects wrapping the result or just the object? 
        // Docs: [ { "status": "ok", ..., "groups": [...] } ]
        return response[0].groups;
    }

    /**
     * Get ARP entries
     * @param query IP, MAC, CIDR, or 'all'
     * @param device Hostname or Device ID (required if query is 'all')
     */
    public async getArp(query: string, device?: string | number): Promise<ArpEntry[]> {
        let endpoint = `resources/ip/arp/${encodeURIComponent(query)}`;
        if (query === 'all' && device) {
            endpoint += `?device=${encodeURIComponent(device)}`;
        }
        const data = await this.request<{ arp: ArpEntry[] }>(endpoint);
        return data.arp;
    }

    /**
     * Get a device by ID
     * Note: LibreNMS API usually returns an array even for single items, or a specific object structure.
     * This is a simplified example.
     */
    public async getDevice(id: number): Promise<Device> {
        const data = await this.request<{ devices: Device[] }>(`devices/${id}`);
        return data.devices[0];
    }

    /**
     * List all ports
     */
    public async getPorts(options: ListPortsOptions = {}): Promise<Port[]> {
        let endpoint = 'ports';
        if (options.columns) {
            endpoint += `?columns=${options.columns.join(',')}`;
        }
        const data = await this.request<{ ports: Port[] }>(endpoint);
        return data.ports;
    }

    /**
     * Get details for a specific port
     */
    public async getPort(portId: number): Promise<Port> {
        const data = await this.request<{ port: Port[] }>(`ports/${portId}`);
        return data.port[0];
    }

    /**
     * Search ports
     * @param query Search string
     * @param field Specific field to search (optional)
     */
    public async searchPorts(query: string, field?: 'ifName' | 'ifAlias' | 'ifDescr'): Promise<Port[]> {
        const endpoint = field
            ? `ports/search/${field}/${encodeURIComponent(query)}`
            : `ports/search/${encodeURIComponent(query)}`;
        const data = await this.request<{ ports: Port[] }>(endpoint);
        return data.ports;
    }

    /**
     * Get IP info for a port
     */
    public async getPortIpInfo(portId: number): Promise<PortIpInfo[]> {
        const data = await this.request<{ addresses: PortIpInfo[] }>(`ports/${portId}/ip`);
        return data.addresses;
    }

    /**
     * Get transceiver info for a port
     */
    public async getPortTransceiver(portId: number): Promise<PortTransceiver[]> {
        const data = await this.request<{ transceivers: PortTransceiver[] }>(`ports/${portId}/transceiver`);
        return data.transceivers;
    }

    /**
     * Get port description
     */
    public async getPortDescription(portId: number): Promise<string> {
        const data = await this.request<{ port_description: string }>(`ports/${portId}/description`);
        return data.port_description;
    }

    /**
     * Update port description
     */
    public async updatePortDescription(portId: number, description: string): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`ports/${portId}/description`, {
            method: 'PATCH',
            body: JSON.stringify({ description }),
        });
    }

    /**
     * Get all VLANs
     */
    public async getVlans(): Promise<Vlan[]> {
        const data = await this.request<{ vlans: Vlan[] }>('resources/vlans');
        return data.vlans;
    }

    /**
     * Get VLANs for a specific device
     */
    public async getVlansByDevice(hostname: string | number): Promise<Vlan[]> {
        const data = await this.request<{ vlans: Vlan[] }>(`devices/${hostname}/vlans`);
        return data.vlans;
    }

    /**
     * Get all Links
     */
    public async getLinks(): Promise<NetworkLink[]> {
        const data = await this.request<{ links: NetworkLink[] }>('resources/links');
        return data.links;
    }

    /**
     * Get Links for a specific device
     */
    public async getLinksByDevice(hostname: string | number): Promise<NetworkLink[]> {
        const data = await this.request<{ links: NetworkLink[] }>(`devices/${hostname}/links`);
        return data.links;
    }

    /**
     * Get Link by ID
     */
    public async getLink(id: number): Promise<NetworkLink> {
        const data = await this.request<{ links: NetworkLink[] }>(`resources/links/${id}`);
        return data.links[0];
    }

    /**
     * Get FDB entries
     * @param mac Optional MAC address filter
     */
    public async getFdb(mac?: string): Promise<FdbEntry[]> {
        const endpoint = mac ? `resources/fdb/${mac}` : 'resources/fdb';
        const data = await this.request<{ ports_fdb: FdbEntry[] }>(endpoint);
        return data.ports_fdb;
    }

    /**
     * Get FDB detailed entries
     * @param mac MAC address
     */
    public async getFdbDetails(mac: string): Promise<FdbDetailEntry[]> {
        const data = await this.request<{ ports_fdb: FdbDetailEntry[] }>(`resources/fdb/${mac}/detail`);
        return data.ports_fdb;
    }

    /**
     * Get NAC entries
     * @param mac Optional MAC address filter
     */
    public async getNac(mac?: string): Promise<NacEntry[]> {
        const endpoint = mac ? `resources/nac/${mac}` : 'resources/nac';
        const data = await this.request<{ ports_nac: NacEntry[] }>(endpoint);
        return data.ports_nac;
    }

    /**
     * List all services
     */
    public async getServices(options: ListServicesOptions = {}): Promise<Service[]> {
        const queryParams = new URLSearchParams();
        if (options.state !== undefined) queryParams.append('state', options.state.toString());
        if (options.type) queryParams.append('type', options.type);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `services?${queryString}` : 'services';

        const data = await this.request<{ services: Service[][] }>(endpoint);
        // The API returns an array of arrays of services? Or just array of services?
        // Docs example: "services": [ [ { ... } ], [ { ... } ] ]
        // It seems to index by device? Or just multiple entries?
        // Let's flatten it which is safer and easier to consume usually
        return data.services.flat();
    }

    /**
     * Get services for a specific device
     */
    public async getServicesByDevice(hostname: string | number, options: ListServicesOptions = {}): Promise<Service[]> {
        const queryParams = new URLSearchParams();
        if (options.state !== undefined) queryParams.append('state', options.state.toString());
        if (options.type) queryParams.append('type', options.type);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `services/${hostname}?${queryString}` : `services/${hostname}`;

        const data = await this.request<{ services: Service[][] }>(endpoint);
        return data.services.flat();
    }

    /**
     * Add service to a device
     */
    public async addService(hostname: string | number, input: AddServiceInput): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`services/${hostname}`, {
            method: 'POST',
            body: JSON.stringify(input),
        });
    }

    /**
     * Edit a service
     */
    public async updateService(serviceId: number, data: Partial<Service>): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`services/${serviceId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    /**
     * Delete a service
     */
    public async deleteService(serviceId: number): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`services/${serviceId}`, {
            method: 'DELETE',
        });
    }

    /**
     * Get BGP sessions
     * @param options Filtering options (hostname, asn, etc.)
     */
    public async getBgpSessions(options: Record<string, string | number> = {}): Promise<BgpSession[]> {
        const queryParams = new URLSearchParams();
        Object.entries(options).forEach(([key, value]) => {
            queryParams.append(key, value.toString());
        });
        const queryString = queryParams.toString();
        const endpoint = queryString ? `bgp?${queryString}` : 'bgp';
        const data = await this.request<{ bgp_sessions: BgpSession[] }>(endpoint);
        return data.bgp_sessions;
    }

    /**
     * Get BGP session by ID
     */
    public async getBgpSession(id: number): Promise<BgpSession> {
        const data = await this.request<{ bgp_session: BgpSession[] }>(`bgp/${id}`);
        return data.bgp_session[0];
    }

    /**
     * Get BGP counters (cbgp)
     */
    public async getBgpCounters(hostname?: string): Promise<BgpCounter[]> {
        const endpoint = hostname ? `routing/bgp/cbgp?hostname=${hostname}` : 'routing/bgp/cbgp';
        const data = await this.request<{ bgp_counters: BgpCounter[] }>(endpoint);
        return data.bgp_counters;
    }

    /**
     * Get IP addresses
     */
    public async getIpAddresses(addressFamily?: 'ipv4' | 'ipv6'): Promise<IpAddress[]> {
        const endpoint = addressFamily ? `resources/ip/addresses/${addressFamily}` : 'resources/ip/addresses';
        const data = await this.request<{ ip_addresses: IpAddress[] }>(endpoint);
        return data.ip_addresses;
    }

    /**
     * Get IP addresses for a network
     */
    public async getNetworkIpAddresses(networkId: number): Promise<IpAddress[]> {
        const data = await this.request<{ addresses: IpAddress[] }>(`resources/ip/networks/${networkId}/ip`);
        return data.addresses;
    }

    /**
     * Get IP networks
     */
    public async getIpNetworks(addressFamily?: 'ipv4' | 'ipv6'): Promise<IpNetwork[]> {
        const endpoint = addressFamily ? `resources/ip/networks/${addressFamily}` : 'resources/ip/networks';
        const data = await this.request<{ ip_networks: IpNetwork[] }>(endpoint);
        return data.ip_networks;
    }

    /**
     * Get IPsec tunnels
     */
    public async getIpsecTunnels(hostname: string | number): Promise<IpsecTunnel[]> {
        const data = await this.request<{ ipsec: IpsecTunnel[] }>(`routing/ipsec/data/${hostname}`);
        return data.ipsec;
    }

    /**
     * Get OSPF neighbours
     */
    public async getOspfNeighbours(hostname?: string): Promise<OspfNeighbour[]> {
        const endpoint = hostname ? `ospf?hostname=${hostname}` : 'ospf';
        const data = await this.request<{ ospf_neighbours: OspfNeighbour[] }>(endpoint);
        return data.ospf_neighbours;
    }

    /**
     * Get OSPF ports
     */
    public async getOspfPorts(hostname?: string): Promise<OspfPort[]> {
        const endpoint = hostname ? `ospf_ports?hostname=${hostname}` : 'ospf_ports';
        const data = await this.request<{ ospf_ports: OspfPort[] }>(endpoint);
        return data.ospf_ports;
    }

    /**
     * Get OSPFv3 neighbours
     */
    public async getOspfv3Neighbours(hostname?: string): Promise<Ospfv3Neighbour[]> {
        const endpoint = hostname ? `ospfv3?hostname=${hostname}` : 'ospfv3';
        const data = await this.request<{ ospfv3_neighbours: Ospfv3Neighbour[] }>(endpoint);
        return data.ospfv3_neighbours;
    }

    /**
     * Get OSPFv3 ports
     */
    public async getOspfv3Ports(hostname?: string): Promise<Ospfv3Port[]> {
        const endpoint = hostname ? `ospfv3_ports?hostname=${hostname}` : 'ospfv3_ports';
        const data = await this.request<{ ospfv3_ports: Ospfv3Port[] }>(endpoint);
        return data.ospfv3_ports;
    }

    /**
     * Get VRFs
     */
    public async getVrfs(options: { hostname?: string; vrfname?: string } = {}): Promise<Vrf[]> {
        const queryParams = new URLSearchParams();
        if (options.hostname) queryParams.append('hostname', options.hostname);
        if (options.vrfname) queryParams.append('vrfname', options.vrfname);
        const queryString = queryParams.toString();
        const endpoint = queryString ? `routing/vrf?${queryString}` : 'routing/vrf';
        const data = await this.request<{ vrfs: Vrf[] }>(endpoint);
        return data.vrfs;
    }

    /**
     * Get VRF by ID
     */
    public async getVrf(id: number): Promise<Vrf> {
        const data = await this.request<{ vrf: Vrf[] }>(`routing/vrf/${id}`);
        return data.vrf[0];
    }

    /**
     * Get MPLS services
     */
    public async getMplsServices(hostname?: string): Promise<MplsService[]> {
        const endpoint = hostname ? `routing/mpls/services?hostname=${hostname}` : 'routing/mpls/services';
        const data = await this.request<{ mpls_services: MplsService[] }>(endpoint);
        return data.mpls_services;
    }

    /**
     * Get MPLS SAPs
     */
    public async getMplsSaps(hostname?: string): Promise<MplsSap[]> {
        const endpoint = hostname ? `routing/mpls/saps?hostname=${hostname}` : 'routing/mpls/saps';
        const data = await this.request<{ saps: MplsSap[] }>(endpoint);
        return data.saps;
    }

    /**
     * List Event Logs
     */
    public async getEventLogs(hostname: string | number, options: Record<string, string | number> = {}): Promise<LogEntry[]> {
        const queryParams = new URLSearchParams();
        Object.entries(options).forEach(([key, value]) => {
            queryParams.append(key, value.toString());
        });
        const queryString = queryParams.toString();
        const endpoint = queryString ? `logs/eventlog/${hostname}?${queryString}` : `logs/eventlog/${hostname}`;
        const data = await this.request<{ logs: LogEntry[] }>(endpoint);
        return data.logs;
    }

    /**
     * List Syslogs
     */
    public async getSyslogs(hostname: string | number, options: Record<string, string | number> = {}): Promise<LogEntry[]> {
        const queryParams = new URLSearchParams();
        Object.entries(options).forEach(([key, value]) => {
            queryParams.append(key, value.toString());
        });
        const queryString = queryParams.toString();
        const endpoint = queryString ? `logs/syslog/${hostname}?${queryString}` : `logs/syslog/${hostname}`;
        const data = await this.request<{ logs: LogEntry[] }>(endpoint); // Assuming similar structure
        return data.logs;
    }

    /**
     * List Alert Logs
     */
    public async getAlertLogs(hostname: string | number): Promise<LogEntry[]> {
        const data = await this.request<{ logs: LogEntry[] }>(`logs/alertlog/${hostname}`);
        return data.logs;
    }

    /**
     * List Auth Logs
     */
    public async getAuthLogs(hostname: string | number): Promise<LogEntry[]> {
        const data = await this.request<{ logs: LogEntry[] }>(`logs/authlog/${hostname}`);
        return data.logs;
    }

    /**
     * Send Syslog (Syslog Sink)
     */
    public async sendSyslog(logs: SyslogEntry | SyslogEntry[]): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>('logs/syslogsink', {
            method: 'POST',
            body: JSON.stringify(logs),
        });
    }

    /**
     * Add Event Log
     */
    public async addEventLog(hostname: string | number, input: AddEventLogInput): Promise<{ status: string; message: string }> {
        return this.request<{ status: string; message: string }>(`devices/${hostname}/eventlog`, {
            method: 'POST',
            body: JSON.stringify(input),
        });
    }

    /**
     * Get ports for a specific device
     */
    public async getPortsByDevice(deviceId: number): Promise<Port[]> {
        const data = await this.request<{ ports: Port[] }>(`devices/${deviceId}/ports`);
        return data.ports;
    }

    /**
     * List all alerts
     */
    public async getAlerts(state: '0' | '1' | '2' | '3' | 'all' = 'all'): Promise<Alert[]> {
        // Note: LibreNMS might use different query params, simplified here
        const endpoint = state === 'all' ? 'alerts' : `alerts?state=${state}`;
        const data = await this.request<{ alerts: Alert[] }>(endpoint);
        return data.alerts;
    }

    /**
     * List all bills
     */
    public async getBills(): Promise<Bill[]> {
        const data = await this.request<{ bills: Bill[] }>('bills');
        return data.bills;
    }

    /**
     * List system options
     */
    public async getSystem(): Promise<any> {
        return this.request('system');
    }

    /**
     * Generic get helper for other endpoints
     * @param endpoint The API endpoint (e.g., 'routing/ospf')
     */
    public async get<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint);
    }
}
