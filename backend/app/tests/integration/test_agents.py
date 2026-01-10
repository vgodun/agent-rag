"""Integration tests for agents API endpoints."""

import pytest


class TestAgentsCRUD:
    """Tests for agent CRUD operations."""

    def test_create_agent(self, client):
        """Test creating a new agent."""
        response = client.post(
            "/api/agents",
            json={
                "name": "Test Agent",
                "type": "custom",
                "config": {
                    "command_prefix": "!",
                    "integrations_enabled": ["rag"],
                },
            },
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Test Agent"
        assert data["type"] == "custom"
        assert data["creator_user_id"] == "system"

    def test_list_agents_empty(self, client):
        """Test listing agents when empty."""
        response = client.get("/api/agents")
        assert response.status_code == 200
        data = response.json()
        assert data["items"] == []
        assert data["total"] == 0

    def test_list_agents_with_pagination(self, client):
        """Test listing agents with pagination."""
        # Create multiple agents
        for i in range(15):
            client.post(
                "/api/agents",
                json={
                    "name": f"Agent {i}",
                    "type": "custom",
                    "config": {
                        "command_prefix": "!",
                        "integrations_enabled": ["rag"],
                    },
                },
            )

        # Test first page
        response = client.get("/api/agents?skip=0&limit=10")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) == 10
        assert data["total"] == 15

    def test_get_agent_by_id(self, client):
        """Test getting a specific agent by ID."""
        # Create an agent
        create_response = client.post(
            "/api/agents",
            json={
                "name": "Get Test Agent",
                "type": "custom",
                "config": {"command_prefix": "!", "integrations_enabled": ["rag"]},
            },
        )
        agent_id = create_response.json()["id"]

        # Get the agent
        response = client.get(f"/api/agents/{agent_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == agent_id
        assert data["name"] == "Get Test Agent"

    def test_get_agent_not_found(self, client):
        """Test getting a non-existent agent."""
        response = client.get("/api/agents/nonexistent-id")
        assert response.status_code == 404

    def test_update_agent(self, client):
        """Test updating an agent."""
        # Create an agent
        create_response = client.post(
            "/api/agents",
            json={
                "name": "Update Test Agent",
                "type": "custom",
                "config": {"command_prefix": "!", "integrations_enabled": ["rag"]},
            },
        )
        agent_id = create_response.json()["id"]

        # Update the agent
        response = client.put(
            f"/api/agents/{agent_id}",
            json={
                "name": "Updated Agent",
                "config": {
                    "command_prefix": "?",
                    "integrations_enabled": ["rag", "calendar"],
                },
            },
        )
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Updated Agent"

    def test_delete_agent(self, client):
        """Test deleting an agent."""
        # Create an agent
        create_response = client.post(
            "/api/agents",
            json={
                "name": "Delete Test Agent",
                "type": "custom",
                "config": {"command_prefix": "!", "integrations_enabled": ["rag"]},
            },
        )
        agent_id = create_response.json()["id"]

        # Delete the agent
        response = client.delete(f"/api/agents/{agent_id}")
        assert response.status_code == 204

        # Verify it's deleted
        response = client.get(f"/api/agents/{agent_id}")
        assert response.status_code == 404


class TestAgentActivation:
    """Tests for agent activation/deactivation."""

    def test_activate_agent(self, client):
        """Test activating an agent in a channel."""
        # Create an agent
        create_response = client.post(
            "/api/agents",
            json={
                "name": "Activation Test Agent",
                "type": "custom",
                "config": {"command_prefix": "!", "integrations_enabled": ["rag"]},
            },
        )
        agent_id = create_response.json()["id"]

        # Activate the agent
        response = client.post(
            f"/api/agents/{agent_id}/activate",
            json={"channel_id": "C123456"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["agent_id"] == agent_id
        assert data["channel_id"] == "C123456"
        assert data["status"] == "activated"

    def test_deactivate_agent(self, client):
        """Test deactivating an agent from a channel."""
        # Create and activate an agent
        create_response = client.post(
            "/api/agents",
            json={
                "name": "Deactivation Test Agent",
                "type": "custom",
                "config": {"command_prefix": "!", "integrations_enabled": ["rag"]},
            },
        )
        agent_id = create_response.json()["id"]

        # Activate first
        client.post(
            f"/api/agents/{agent_id}/activate",
            json={"channel_id": "C123456"},
        )

        # Deactivate the agent
        response = client.post(
            f"/api/agents/{agent_id}/deactivate",
            json={"channel_id": "C123456"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "deactivated"


class TestErrorHandling:
    """Tests for error handling and edge cases."""

    def test_invalid_sort_direction(self, client):
        """Test invalid sort direction parameter."""
        response = client.get("/api/agents?sort_dir=invalid")
        assert response.status_code == 422

    def test_get_agent_validation(self, client):
        """Test validation for pagination parameters."""
        response = client.get("/api/agents?limit=-1")
        assert response.status_code == 422

