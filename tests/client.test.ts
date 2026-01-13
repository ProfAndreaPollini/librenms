import { describe, it, expect, vi } from 'vitest';
import { LibreNMS } from '../src/LibreNMS';

// Mock global fetch
vi.stubGlobal('fetch', vi.fn());

describe('LibreNMS Client', () => {
    const config = {
        url: 'http://librenms.example.com',
        token: 'test-token',
    };

    it('should initialize correctly', () => {
        const client = new LibreNMS(config);
        expect(client).toBeInstanceOf(LibreNMS);
    });

    it('should fetch devices', async () => {
        const mockDevices = [{ device_id: 1, hostname: 'router1' }];
        const mockResponse = {
            status: 'ok',
            count: 1,
            devices: mockDevices,
        };

        // Mock successful fetch response
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => mockResponse,
        });

        const client = new LibreNMS(config);
        const devices = await client.getDevices();

        expect(devices).toEqual(mockDevices);
        expect(fetch).toHaveBeenCalledWith(
            'http://librenms.example.com/api/v0/devices',
            expect.objectContaining({
                headers: expect.objectContaining({
                    'X-Auth-Token': 'test-token',
                }),
            })
        );

    });

    it('should list devices with options', async () => {
        const client = new LibreNMS(config);
        const mockDevices = [{ device_id: 1, hostname: 'router1', sysName: 'sys1' }];
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', devices: mockDevices, count: 1 }),
        });

        const devices = await client.getDevices({ type: 'up' });
        expect(devices).toEqual(mockDevices);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('devices?type=up'),
            expect.anything()
        );
    });

    it('should add a device', async () => {
        const client = new LibreNMS(config);
        const input = { hostname: 'new-router', version: 'v2c', community: 'public' } as const;
        const mockResponse = {
            status: 'ok',
            message: 'Device added',
            devices: [{ device_id: 57, hostname: 'new-router' }]
        };

        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => mockResponse
        });

        const result = await client.addDevice(input);
        expect(result).toEqual(mockResponse.devices[0]);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('devices'),
            expect.objectContaining({
                method: 'POST',
                body: JSON.stringify(input)
            })
        );
    });

    it('should get ARP entries', async () => {
        const client = new LibreNMS(config);
        const mockArp = [{ port_id: 229, mac_address: '00:00:00:00:00:00', ipv4_address: '1.2.3.4', context_name: '' }];
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', arp: mockArp, count: 1 }),
        });

        const arp = await client.getArp('1.2.3.4');
        expect(arp).toEqual(mockArp);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('resources/ip/arp/1.2.3.4'),
            expect.anything()
        );
    });

    it('should get a specific port', async () => {
        const client = new LibreNMS(config);
        const mockPort = { port_id: 100, ifName: 'Gi0/1' };
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', port: [mockPort] }),
        });

        const port = await client.getPort(100);
        expect(port).toEqual(mockPort);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('ports/100'),
            expect.anything()
        );
    });

    it('should get VLANs', async () => {
        const client = new LibreNMS(config);
        const mockVlans = [{ vlan_id: 1, vlan_name: 'default', vlan_vlan: 1, vlan_domain: 1, vlan_type: 'ethernet', vlan_state: 1 }];
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', vlans: mockVlans }),
        });

        const vlans = await client.getVlans();
        expect(vlans).toEqual(mockVlans);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('resources/vlans'),
            expect.anything()
        );
    });

    it('should get services', async () => {
        const client = new LibreNMS(config);
        const mockService = { service_id: 1, service_desc: 'NTP', service_status: 0 };
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', services: [[mockService]] }),
        });

        const services = await client.getServices();
        expect(services).toEqual([mockService]);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('services'),
            expect.anything()
        );
    });

    it('should get BGP sessions', async () => {
        const client = new LibreNMS(config);
        const mockBgp = { bgpPeer_id: 1, bgpPeerIdentifier: '1.2.3.4', bgpPeerState: 'established' };
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', bgp_sessions: [mockBgp] }),
        });

        const bgp = await client.getBgpSessions();
        expect(bgp).toEqual([mockBgp]);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('bgp'),
            expect.anything()
        );
    });

    it('should get OSPF neighbours', async () => {
        const client = new LibreNMS(config);
        const mockOspf = { ospfNbrIpAddr: '10.0.0.1', ospfNbrState: 'full' };
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', ospf_neighbours: [mockOspf] }),
        });

        const ospf = await client.getOspfNeighbours();
        expect(ospf).toEqual([mockOspf]);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('ospf'),
            expect.anything()
        );
    });

    it('should get event logs', async () => {
        const client = new LibreNMS(config);
        const mockLog = { hostname: 'localhost', message: 'test', datetime: '2023-01-01' } as any;
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', logs: [mockLog] }),
        });

        const logs = await client.getEventLogs('localhost');
        expect(logs).toEqual([mockLog]);
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('logs/eventlog/localhost'),
            expect.anything()
        );
    });

    it('should add event log', async () => {
        const client = new LibreNMS(config);
        (fetch as any).mockResolvedValue({
            ok: true,
            json: async () => ({ status: 'ok', message: 'Eventlog entry added' }),
        });

        const result = await client.addEventLog('localhost', { text: 'Test log', severity: '1' });
        expect(result.status).toBe('ok');
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('devices/localhost/eventlog'),
            expect.objectContaining({ method: 'POST' })
        );
    });
});
