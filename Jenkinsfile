pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        timeout(time: 25, unit: 'MINUTES')
    }

    stages {
        stage('Build & deploy') {
            steps {
                sh 'docker compose -f docker-compose.prod.yml up -d --build'
            }
        }

        stage('Health check') {
            steps {
                sh '''
                    for i in $(seq 1 20); do
                        if curl -fs http://bits-uat-ui/ > /dev/null; then
                            echo "Website is up"
                            exit 0
                        fi
                        sleep 3
                    done
                    echo "Website did not respond"
                    docker logs --tail 50 bits-uat-ui
                    exit 1
                '''
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f'
        }
    }
}
