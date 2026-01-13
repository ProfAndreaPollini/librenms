export interface LibreNMSConfig {
    url: string;
    token: string;
}

export interface Device {
    device_id: number;
    hostname: string;
    sysName: string;
    ip: string;
    hardware: string;
    os: string;
    version: string;
    features: string;
    location: string;
    uptime: number;
    status: boolean;
    type: string;
}

export interface ApiResponse<T> {
    status: string;
    count: number;
    devices: T[]; // LibreNMS specifically returns 'devices' for the list index, but can vary.
    // Note: Real LibreNMS API responses can be inconsistent.
    // We will type strictly what we expect but keep in mind response normalization might be needed.
}


export interface Port {
    port_id: number;
    device_id: number;
    ifName: string;
    ifDescr: string;
    ifAlias: string;
    ifSpeed: number;
    ifAdminStatus: string;
    ifOperStatus: string;
}

export interface Alert {
    id: number;
    device_id: number;
    rule_id: number;
    state: number; // 0 = ok, 1 = alert, etc.
    timestamp: string;
    message: string;
}

// Devices Input/Output Types

export interface ListDevicesOptions {
    order?: string; // e.g., 'hostname DESC'
    type?: 'all' | 'active' | 'ignored' | 'up' | 'down' | 'disabled' | 'os' | 'mac' | 'ipv4' | 'ipv6' | 'location' | 'location_id' | 'hostname' | 'sysName' | 'display' | 'device_id' | 'serial' | 'version' | 'hardware' | 'features';
    query?: string; // Used when type is set to a search field
}

export interface AddDeviceInput {
    hostname: string;
    display?: string;
    snmpver?: 'v1' | 'v2c' | 'v3';
    port?: number;
    transport?: string;
    port_association_mode?: 'ifIndex' | 'ifName' | 'ifDescr' | 'ifAlias';
    community?: string; // v1/v2c
    authlevel?: 'noAuthNoPriv' | 'authNoPriv' | 'authPriv'; // v3
    authname?: string; // v3
    authpass?: string; // v3
    authalgo?: 'MD5' | 'SHA' | 'SHA-224' | 'SHA-256' | 'SHA-384' | 'SHA-512'; // v3
    cryptopass?: string; // v3
    cryptoalgo?: 'AES' | 'DES'; // v3
    force_add?: boolean;
    ping_fallback?: boolean;
    os?: string; // ICMP only
    hardware?: string; // ICMP only
    sysName?: string; // ICMP only
}

export interface DeviceAvailability {
    duration: number;
    availability_perc: string;
}

export interface DeviceOutage {
    going_down: number;
    up_again: number | null;
}

export interface DeviceGroup {
    id: number;
    name: string;
    desc: string;
    pattern: string;
}

export interface ListPortsOptions {
    columns?: string[]; // e.g., ['ifName', 'port_id']
}

export interface PortIpInfo {
    ipv4_address_id: string;
    ipv4_address: string;
    ipv4_prefixlen: string;
    ipv4_network_id: string;
    port_id: string;
    context_name: string;
}

export interface PortTransceiver {
    id: number;
    device_id: number;
    port_id: number;
    type: string;
    vendor: string;
    serial: string;
    [key: string]: any;
}

export interface ArpEntry {
    port_id: number;
    mac_address: string;
    ipv4_address: string;
    context_name: string;
}

export interface Vlan {
    vlan_id?: number; // Optional as per device list output
    device_id?: number;
    vlan_vlan: number;
    vlan_domain: number;
    vlan_name: string;
    vlan_type: string;
    vlan_state: number;
}

export interface NetworkLink {
    id: number;
    local_port_id: number;
    local_device_id: number;
    remote_port_id: number;
    active: number;
    protocol: string;
    remote_hostname: string;
    remote_device_id: number;
    remote_port: string;
    remote_platform: string | null;
    remote_version: string | null;
}

export interface FdbEntry {
    ports_fdb_id: number;
    port_id: number;
    mac_address: string;
    vlan_id: number;
    device_id: number;
    created_at: string;
    updated_at: string;
}

export interface FdbDetailEntry {
    hostname: string;
    sysName: string;
    ifName: string;
    ifAlias: string;
    ifDescr: string;
    last_seen: string;
    updated_at: string;
}

export interface NacEntry {
    ports_nac_id: number;
    device_id: number;
    port_id: number;
    mac_address: string;
    ip_address: string;
    username: string;
    [key: string]: any;
}




export interface Service {
    service_id: number;
    device_id: number;
    service_ip: string;
    service_type: string;
    service_desc: string;
    service_param: string;
    service_ignore: number;
    service_status: number; // 0=Ok, 1=Warning, 2=Critical
    service_changed: number;
    service_message: string;
    service_disabled: number;
    service_ds: string; // JSON string
}

export interface ListServicesOptions {
    state?: 0 | 1 | 2;
    type?: string;
}

export interface AddServiceInput {
    type: string;
    ip: string;
    desc?: string;
    param?: string;
    ignore?: boolean;
}

export interface BgpSession {
    bgpPeer_id: number;
    device_id: number;
    bgpPeerIdentifier: string;
    bgpPeerRemoteAs: number;
    bgpPeerState: string;
    bgpPeerAdminStatus: string;
    bgpLocalAddr: string;
    bgpPeerRemoteAddr: string;
    bgpPeerDescr: string;
    [key: string]: any;
}

export interface BgpCounter {
    device_id: string;
    bgpPeerIdentifier: string;
    afi: string;
    safi: string;
    [key: string]: any;
}

export interface IpAddress {
    ipv4_address_id?: string;
    ipv4_address?: string;
    ipv4_prefixlen?: string;
    ipv4_network_id?: string;
    port_id?: string;
    // IPv6 fields might differ, adding index signature for flexibility
    [key: string]: any;
}

export interface IpNetwork {
    ipv4_network_id?: string;
    ipv4_network?: string;
    // IPv6 fields
    [key: string]: any;
}

export interface IpsecTunnel {
    tunnel_id: string;
    device_id: string;
    peer_addr: string;
    local_addr: string;
    tunnel_status: string;
    [key: string]: any;
}

export interface OspfNeighbour {
    device_id: string;
    port_id: string;
    ospfNbrIpAddr: string;
    ospfNbrRtrId: string;
    ospfNbrState: string;
    [key: string]: any;
}

export interface OspfPort {
    id: number;
    device_id: number;
    ospfIfIpAddress: string;
    ospfIfState: string;
    [key: string]: any;
}

export interface Ospfv3Neighbour {
    id: number;
    device_id: number;
    router_id: string;
    ospfv3NbrState: string;
    [key: string]: any;
}

export interface Ospfv3Port {
    id: number;
    device_id: number;
    port_id: number;
    [key: string]: any;
}

export interface Vrf {
    vrf_id: string;
    vrf_name: string;
    device_id: string;
    [key: string]: any;
}

export interface MplsService {
    svc_id: number;
    device_id: number;
    svcType: string;
    svcAdminStatus: string;
    svcOperStatus: string;
    hostname: string;
    [key: string]: any;
}

export interface MplsSap {
    sap_id: number;
    svc_id: number;
    ifName: string;
    device_id: number;
    sapAdminStatus: string;
    sapOperStatus: string;
    hostname: string;
    [key: string]: any;
}

export interface Bill {
    bill_id: number;
    bill_name: string;
    bill_type: string;
    bill_cdr: number;
}

export interface LogEntry {
    hostname: string;
    sysName: string;
    event_id?: string;
    host: string;
    device_id: string;
    datetime: string;
    message: string;
    type?: string;
    reference?: string;
    username?: string;
    severity?: string;
    [key: string]: any;
}

export interface SyslogEntry {
    msg: string;
    host: string;
    facility?: number;
    priority?: string;
    program?: string;
    timestamp?: string;
    severity?: number;
    level?: string;
    [key: string]: any;
}

export interface AddEventLogInput {
    text: string;
    severity: string;
    type?: string;
}

// A more generic response for other endpoints
export interface GenericApiResponse<T> {
    status: string;
    message?: string;
    data?: T;
}
