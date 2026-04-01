import { dbService } from './services/database.service.js';
async function healthCheck() {
    try {
        const isHealthy = await dbService.healthCheck();
        if (isHealthy) {
            console.log('Health check passed');
            process.exit(0);
        }
        else {
            console.error('Health check failed - database not accessible');
            process.exit(1);
        }
    }
    catch (error) {
        console.error('Health check error:', error);
        process.exit(1);
    }
}
// Run health check
healthCheck();
//# sourceMappingURL=health-check.js.map