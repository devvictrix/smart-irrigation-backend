import { IrrigationService } from './irrigation.service.js';

export const initializeIrrigationSystem = async () => {
    try {
        await IrrigationService.connect();
        IrrigationService.subscribe();
        IrrigationService.handleMessages();
        console.log('🌿 Smart Irrigation System Initialized.');
    } catch (error) {
        console.error('Failed to initialize Smart Irrigation System:', error);
    }
};